import type { GameRulesConfig, PythonTopicId } from '../types/lab';

export interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string | null;
  friendlyError: string | null;
  errorHint: string | null;
  engine: 'pyodide' | 'fallback';
}

export interface TopicEvaluationResult {
  passed: boolean;
  checks: Array<{ label: string; ok: boolean; hint?: string }>;
  rulesPatch?: Partial<GameRulesConfig>;
  runResult: RunResult;
}

export interface PyodideLoadState {
  status: 'idle' | 'loading' | 'ready' | 'fallback';
  progress: number;
  label: string;
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (msg: string) => void }) => void;
  setStderr: (options: { batched: (msg: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const PYODIDE_TIMEOUT_MS = 9000;

let pyodidePromise: Promise<PyodideInstance> | null = null;
let pyodideInstance: PyodideInstance | null = null;
let loadState: PyodideLoadState = {
  status: 'idle',
  progress: 0,
  label: 'Ожидание запуска Python',
};
let progressTimer: number | null = null;

const listeners = new Set<(state: PyodideLoadState) => void>();

export function subscribePyodideState(cb: (state: PyodideLoadState) => void): () => void {
  listeners.add(cb);
  cb(loadState);
  return () => listeners.delete(cb);
}

// Keep backward-compatible helper if anything subscribes to status string
export function subscribePyodideStatus(
  cb: (status: 'idle' | 'loading' | 'ready' | 'error') => void,
): () => void {
  return subscribePyodideState((s) =>
    cb(s.status === 'fallback' ? 'error' : s.status),
  );
}

function updateState(patch: Partial<PyodideLoadState>) {
  loadState = { ...loadState, ...patch };
  listeners.forEach((cb) => cb(loadState));
}

function startProgressTicker() {
  if (progressTimer !== null) return;
  progressTimer = window.setInterval(() => {
    if (loadState.status !== 'loading') {
      if (progressTimer !== null) {
        clearInterval(progressTimer);
        progressTimer = null;
      }
      return;
    }
    const next = loadState.progress < 88 ? loadState.progress + 4 : loadState.progress;
    const label =
      next < 35
        ? 'Загружаем движок Python... 🐍'
        : next < 70
          ? 'Подготавливаем среду выполнения и кэш...'
          : 'Почти готово — запускаем Python...';
    updateState({ progress: next, label });
  }, 450);
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (window.loadPyodide) resolve();
      else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Script load failed')), { once: true });
      }
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Не удалось загрузить Pyodide с CDN.'));
    document.head.appendChild(script);
  });
}

export async function ensurePyodide(): Promise<PyodideInstance> {
  if (pyodideInstance) return pyodideInstance;
  if (pyodidePromise) return pyodidePromise;

  updateState({
    status: 'loading',
    progress: 14,
    label: 'Загружаем движок Python... 🐍',
  });
  startProgressTicker();

  pyodidePromise = (async () => {
    try {
      await loadScript(`${PYODIDE_INDEX_URL}pyodide.js`);
      updateState({ progress: Math.max(loadState.progress, 48) });
      if (!window.loadPyodide) {
        throw new Error('Функция loadPyodide не найдена.');
      }
      const instance = await window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      pyodideInstance = instance;
      updateState({
        status: 'ready',
        progress: 100,
        label: 'Python готов (закэширован)',
      });
      return instance;
    } catch (err) {
      updateState({
        status: 'fallback',
        progress: 100,
        label: 'Быстрый встроенный режим Python',
      });
      throw err;
    }
  })();

  return pyodidePromise;
}

async function getPyodideWithTimeout(): Promise<PyodideInstance | null> {
  if (pyodideInstance) return pyodideInstance;
  try {
    const result = await Promise.race([
      ensurePyodide(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), PYODIDE_TIMEOUT_MS)),
    ]);
    if (!result && loadState.status === 'loading') {
      updateState({
        status: 'fallback',
        progress: 100,
        label: 'Быстрый встроенный режим Python (медленный Wi-Fi)',
      });
    }
    return result;
  } catch {
    return null;
  }
}

export function translatePythonError(raw: string, code: string): { friendly: string; hint: string } {
  const lineMatch = raw.match(/line\s+(\d+)/i);
  const lineInfo = lineMatch ? ` (строка ${lineMatch[1]})` : '';
  const lineNum = lineMatch ? Number(lineMatch[1]) : null;
  const problemLine = lineNum ? code.split('\n')[lineNum - 1] ?? '' : '';

  if (raw.includes('IndentationError')) {
    return {
      friendly: `Ошибка отступа${lineInfo}. В Python строки внутри if, elif и else должны быть сдвинуты вправо на 4 пробела.`,
      hint: 'Поставь курсор перед строкой и нажми Tab — это добавит ровно 4 пробела.',
    };
  }

  if (raw.includes('SyntaxError')) {
    if (/\b(if|elif)\b/.test(problemLine) && /[^=!<>]=[^=]/.test(problemLine)) {
      return {
        friendly: `Ошибка сравнения${lineInfo}: внутри условия использован один знак «=» вместо двойного «==».`,
        hint: '«=» кладёт значение в переменную, а «==» сравнивает два значения. Замени = на ==.',
      };
    }
    if (/\b(if|elif|else)\b/.test(problemLine) && !problemLine.trim().endsWith(':')) {
      return {
        friendly: `Пропущено двоеточие${lineInfo}. После строк if, elif и else обязательно нужно двоеточие «:».`,
        hint: 'Добавь символ «:» в самый конец строки с условием.',
      };
    }
    if (raw.includes('unterminated string')) {
      return {
        friendly: `Незакрытая строка${lineInfo}. Ты открыл кавычку, но забыл её закрыть.`,
        hint: 'Проверь, что у текста с обеих сторон стоят одинаковые кавычки: "текст".',
      };
    }
    return {
      friendly: `Синтаксическая ошибка${lineInfo}. Python не смог прочитать эту строку.`,
      hint: 'Проверь кавычки, скобки в print(...), двоеточия после if/elif/else и двойное ==.',
    };
  }

  if (raw.includes('NameError')) {
    const varMatch = raw.match(/name '([^']+)' is not defined/);
    const varName = varMatch ? varMatch[1] : 'переменная';
    return {
      friendly: `Программа не знает слово «${varName}»${lineInfo}.`,
      hint: `Если «${varName}» — это обычный текст, возьми его в кавычки "...". Если это переменная — проверь правильность имени.`,
    };
  }

  if (raw.includes('TypeError')) {
    return {
      friendly: `Ошибка типов данных${lineInfo}. Нельзя напрямую складывать текст и число знаком «+».`,
      hint: 'Если хочешь вывести текст и число вместе в print(), разделяй их запятой: print("Очки:", score).',
    };
  }

  return {
    friendly: `Ошибка при запуске${lineInfo}.`,
    hint: 'Проверь последнюю изменённую строку: кавычки, отступы и имена переменных.',
  };
}

// ============================================================================
// PLAN B: Built-in Lightweight Python-Subset Emulator (for offline / slow Wi-Fi)
// ============================================================================

type PyVal = string | number | boolean | PyVal[];

function splitTopLevelArgs(raw: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote: string | null = null;
  let depth = 0;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      cur += ch;
      if (ch === quote && raw[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '(' || ch === '[') {
      depth++;
      cur += ch;
    } else if (ch === ')' || ch === ']') {
      depth = Math.max(0, depth - 1);
      cur += ch;
    } else if (ch === ',' && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function evalExprFallback(expr: string, env: Record<string, PyVal>, lineNum: number): PyVal {
  const trimmed = expr.trim();
  if (!trimmed) throw new Error(`SyntaxError: line ${lineNum}`);

  // String literal
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.indexOf('"', 1) === trimmed.length - 1) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.indexOf("'", 1) === trimmed.length - 1)
  ) {
    return trimmed.slice(1, -1);
  }

  // Number literal
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }

  // List literal
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevelArgs(inner).map((item) => evalExprFallback(item, env, lineNum));
  }

  // random.choice(...)
  const randMatch = trimmed.match(/^random\.choice\s*\((.+)\)$/);
  if (randMatch) {
    const arr = evalExprFallback(randMatch[1], env, lineNum);
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error(`TypeError: line ${lineNum}`);
    }
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Simple binary arithmetic (+, -, *)
  const arithMatch = trimmed.match(/^(.+?)\s*([+\-*])\s*(.+)$/);
  if (arithMatch) {
    const left = evalExprFallback(arithMatch[1], env, lineNum);
    const op = arithMatch[2];
    const right = evalExprFallback(arithMatch[3], env, lineNum);
    if (op === '+' && (typeof left === 'string' || typeof right === 'string')) {
      if (typeof left === 'string' && typeof right === 'string') return left + right;
      throw new Error(`TypeError: line ${lineNum}`);
    }
    if (typeof left === 'number' && typeof right === 'number') {
      if (op === '+') return left + right;
      if (op === '-') return left - right;
      return left * right;
    }
  }

  // Variable lookup
  if (/^[A-Za-z_]\w*$/.test(trimmed)) {
    if (trimmed in env) return env[trimmed];
    throw new Error(`NameError: name '${trimmed}' is not defined on line ${lineNum}`);
  }

  throw new Error(`SyntaxError: line ${lineNum}`);
}

function evalCondFallback(cond: string, env: Record<string, PyVal>, lineNum: number): boolean {
  const m = cond.match(/^(.+?)\s*(==|!=|>=|<=|>|<)\s*(.+)$/);
  if (!m) {
    if (/[^=!<>]=[^=]/.test(cond)) {
      throw new Error(`SyntaxError: invalid syntax on line ${lineNum}`);
    }
    const v = evalExprFallback(cond, env, lineNum);
    return Boolean(v);
  }
  const l = evalExprFallback(m[1], env, lineNum);
  const op = m[2];
  const r = evalExprFallback(m[3], env, lineNum);
  if (op === '==') return l === r;
  if (op === '!=') return l !== r;
  if (op === '>=') return Number(l) >= Number(r);
  if (op === '<=') return Number(l) <= Number(r);
  if (op === '>') return Number(l) > Number(r);
  return Number(l) < Number(r);
}

function runFallbackInterpreter(
  code: string,
  initialEnv: Record<string, PyVal> = {},
): { ok: boolean; stdout: string; env: Record<string, PyVal>; rawError: string | null } {
  const env: Record<string, PyVal> = { ...initialEnv };
  const stdoutLines: string[] = [];
  const rawLines = code.split(/\r?\n/);

  let branchActive: boolean | null = null;
  let branchTaken = false;

  try {
    for (let i = 0; i < rawLines.length; i++) {
      const lineNum = i + 1;
      const rawLine = rawLines[i];
      const noComment = rawLine.replace(/#(?=(?:[^"']*["'][^"']*["'])*[^"']*$).*$/, '');
      const trimmed = noComment.trim();
      if (!trimmed) continue;

      // Check unterminated string quotes
      const singleCount = (trimmed.match(/'/g) || []).length;
      const doubleCount = (trimmed.match(/"/g) || []).length;
      if (doubleCount % 2 !== 0 && singleCount % 2 !== 0) {
        throw new Error(`SyntaxError: unterminated string on line ${lineNum}`);
      }
      if (doubleCount % 2 !== 0 && !trimmed.includes("'")) {
        throw new Error(`SyntaxError: unterminated string on line ${lineNum}`);
      }
      if (singleCount % 2 !== 0 && !trimmed.includes('"')) {
        throw new Error(`SyntaxError: unterminated string on line ${lineNum}`);
      }

      const indent = rawLine.match(/^(\s*)/)?.[1].length ?? 0;

      if (indent === 0) {
        if (/^(if|elif)\b/.test(trimmed)) {
          const isElif = trimmed.startsWith('elif');
          if (!trimmed.endsWith(':')) {
            throw new Error(`SyntaxError: expected ':' on line ${lineNum}`);
          }
          const condExpr = trimmed.replace(/^(if|elif)\s+/, '').slice(0, -1).trim();
          if (!isElif) {
            branchTaken = evalCondFallback(condExpr, env, lineNum);
            branchActive = branchTaken;
          } else if (!branchTaken) {
            branchTaken = evalCondFallback(condExpr, env, lineNum);
            branchActive = branchTaken;
          } else {
            branchActive = false;
          }
          continue;
        }

        if (/^else\b/.test(trimmed)) {
          if (!trimmed.endsWith(':')) {
            throw new Error(`SyntaxError: expected ':' on line ${lineNum}`);
          }
          branchActive = !branchTaken;
          branchTaken = true;
          continue;
        }

        branchActive = null;
        branchTaken = false;
      } else {
        if (branchActive === null) {
          throw new Error(`IndentationError: unexpected indent on line ${lineNum}`);
        }
        if (!branchActive) continue;
      }

      if (trimmed.startsWith('import ')) continue;

      const printMatch = trimmed.match(/^print\s*\(([\s\S]*)\)$/);
      if (printMatch) {
        const inner = printMatch[1].trim();
        if (!inner) {
          stdoutLines.push('');
        } else {
          const args = splitTopLevelArgs(inner).map((a) => {
            const v = evalExprFallback(a, env, lineNum);
            return Array.isArray(v) ? JSON.stringify(v) : String(v);
          });
          stdoutLines.push(args.join(' '));
        }
        continue;
      }

      const assignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch) {
        const [, varName, rhs] = assignMatch;
        env[varName] = evalExprFallback(rhs, env, lineNum);
        continue;
      }

      throw new Error(`SyntaxError: line ${lineNum}`);
    }

    return {
      ok: true,
      stdout: stdoutLines.join('\n').trim(),
      env,
      rawError: null,
    };
  } catch (err) {
    return {
      ok: false,
      stdout: stdoutLines.join('\n').trim(),
      env,
      rawError: err instanceof Error ? err.message : String(err),
    };
  }
}

async function execIsolatedPython(
  pyodide: PyodideInstance,
  code: string,
): Promise<{ ok: boolean; stdout: string; rawError: string | null }> {
  const outLines: string[] = [];
  pyodide.setStdout({ batched: (msg: string) => outLines.push(msg) });
  pyodide.setStderr({ batched: () => {} });
  try {
    const wrapped = `_ns = {}\nexec(${JSON.stringify(code)}, _ns)\n`;
    await pyodide.runPythonAsync(wrapped);
    return { ok: true, stdout: outLines.join('\n').trim(), rawError: null };
  } catch (err) {
    return {
      ok: false,
      stdout: outLines.join('\n').trim(),
      rawError: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function runAndEvaluateTopic(
  topicId: PythonTopicId,
  code: string,
): Promise<TopicEvaluationResult> {
  const pyodide = await getPyodideWithTimeout();
  const engine: 'pyodide' | 'fallback' = pyodide ? 'pyodide' : 'fallback';

  const baseRun = pyodide
    ? await execIsolatedPython(pyodide, code)
    : runFallbackInterpreter(code);

  if (!baseRun.ok) {
    const translated = translatePythonError(baseRun.rawError ?? '', code);
    return {
      passed: false,
      checks: [{ label: 'Программа без ошибок', ok: false, hint: translated.hint }],
      runResult: {
        ok: false,
        stdout: baseRun.stdout,
        stderr: baseRun.rawError,
        friendlyError: translated.friendly,
        errorHint: translated.hint,
        engine,
      },
    };
  }

  const runResult: RunResult = {
    ok: true,
    stdout: baseRun.stdout,
    stderr: null,
    friendlyError: null,
    errorHint: null,
    engine,
  };

  const runProbe = async (
    probeCode: string,
    envSeed: Record<string, PyVal> = {},
  ): Promise<{ stdout: string; env?: Record<string, PyVal> }> => {
    if (pyodide) {
      const r = await execIsolatedPython(pyodide, probeCode);
      return { stdout: r.stdout };
    }
    const r = runFallbackInterpreter(probeCode, envSeed);
    return { stdout: r.stdout, env: r.env };
  };

  if (topicId === 'vars') {
    let parsed: { title?: unknown; lives?: unknown; speed?: unknown; target?: unknown } = {};
    if (pyodide) {
      const probe = await runProbe(
        `${code}\nimport json\nprint("__META__=" + json.dumps({"title": locals().get("title"), "lives": locals().get("lives"), "speed": locals().get("speed"), "target": locals().get("target")}, ensure_ascii=False))`,
      );
      const metaLine = probe.stdout.split('\n').find((l) => l.startsWith('__META__='));
      if (metaLine) {
        try {
          parsed = JSON.parse(metaLine.slice(9));
        } catch {
          parsed = {};
        }
      }
    } else {
      const fb = baseRun as ReturnType<typeof runFallbackInterpreter>;
      parsed = {
        title: fb.env.title,
        lives: fb.env.lives,
        speed: fb.env.speed,
        target: fb.env.target,
      };
    }

    const hasTitle = typeof parsed.title === 'string' && parsed.title.trim().length > 0;
    const hasLives = typeof parsed.lives === 'number' && parsed.lives >= 1 && parsed.lives <= 10;
    const hasSpeed = typeof parsed.speed === 'number' && parsed.speed >= 1 && parsed.speed <= 20;
    const hasTarget = typeof parsed.target === 'number' && parsed.target >= 10;
    const hasPrint = /\bprint\s*\(/.test(code) && baseRun.stdout.length > 0;

    const checks = [
      { label: 'Название игры в title = "..."', ok: hasTitle, hint: 'Задай текст в кавычках, например: title = "Ловец"' },
      { label: 'Число жизней lives (от 1 до 10)', ok: hasLives, hint: 'Например: lives = 3' },
      { label: 'Скорость героя speed (от 1 до 20)', ok: hasSpeed, hint: 'Например: speed = 6' },
      { label: 'Цель очков target (от 10 и выше)', ok: hasTarget, hint: 'Например: target = 50' },
      { label: 'Есть вывод в консоль через print()', ok: hasPrint, hint: 'Добавь print(title)' },
    ];

    const passed = checks.every((c) => c.ok);
    return {
      passed,
      checks,
      runResult,
      rulesPatch: passed
        ? {
            title: String(parsed.title).trim(),
            lives: Math.round(Number(parsed.lives)),
            speed: Math.round(Number(parsed.speed)),
            targetScore: Math.round(Number(parsed.target)),
          }
        : undefined,
    };
  }

  if (topicId === 'collision') {
    const cleanBody = code
      .split('\n')
      .filter((l) => !/^\s*(item|score|lives)\s*=/.test(l))
      .join('\n');

    const checkItem = async (itemName: string) => {
      if (pyodide) {
        const probe = await runProbe(
          `item = "${itemName}"\nscore = 0\nlives = 3\n${cleanBody}\nimport json\nprint("__RES__=" + json.dumps({"score": score, "lives": lives}))`,
        );
        const line = probe.stdout.split('\n').find((l) => l.startsWith('__RES__='));
        if (!line) return null;
        try {
          return JSON.parse(line.slice(8)) as { score: number; lives: number };
        } catch {
          return null;
        }
      }
      const fb = runFallbackInterpreter(cleanBody, { item: itemName, score: 0, lives: 3 });
      return { score: Number(fb.env.score ?? 0), lives: Number(fb.env.lives ?? 3) };
    };

    const gRes = await checkItem('gift');
    const iRes = await checkItem('ice');

    const giftWorks = Boolean(gRes && gRes.score > 0 && gRes.lives === 3);
    const iceWorks = Boolean(iRes && iRes.lives < 3 && iRes.score === 0);
    const hasIfElif = /\bif\b[\s\S]*==[\s\S]*:/.test(code) && /\belif\b[\s\S]*==[\s\S]*:/.test(code);

    const checks = [
      { label: 'Используется условие if ... == ... и elif ... == ...', ok: hasIfElif, hint: 'Проверь if item == "gift": и elif item == "ice":' },
      { label: 'Если пойман "gift" — score увеличивается', ok: giftWorks, hint: 'Внутри if напиши score = score + 10' },
      { label: 'Если поймана "ice" — lives уменьшается', ok: iceWorks, hint: 'Внутри elif напиши lives = lives - 1' },
    ];

    const passed = checks.every((c) => c.ok);
    return {
      passed,
      checks,
      runResult,
      rulesPatch:
        passed && gRes && iRes
          ? {
              giftPoints: Math.max(5, Math.round(gRes.score)),
              obstaclePenalty: Math.max(1, Math.round(3 - iRes.lives)),
            }
          : undefined,
    };
  }

  if (topicId === 'winlose') {
    const cleanBody = code
      .split('\n')
      .filter((l) => !/^\s*(score|target|lives|status)\s*=/.test(l))
      .join('\n');

    const runCase = async (s: number, t: number, l: number) => {
      if (pyodide) {
        const probe = await runProbe(
          `score = ${s}\ntarget = ${t}\nlives = ${l}\nstatus = "play"\n${cleanBody}\nprint("__ST__=" + str(status))`,
        );
        const line = probe.stdout.split('\n').find((ln) => ln.startsWith('__ST__='));
        return line ? line.slice(7).trim() : '';
      }
      const fb = runFallbackInterpreter(cleanBody, { score: s, target: t, lives: l, status: 'play' });
      return String(fb.env.status ?? '');
    };

    const stWin = await runCase(60, 50, 2);
    const stLose = await runCase(10, 50, 0);
    const stPlay = await runCase(20, 50, 2);

    const checks = [
      { label: 'Когда score >= target — status становится "win"', ok: stWin === 'win', hint: 'Проверь: if score >= target: -> status = "win"' },
      { label: 'Когда lives <= 0 — status становится "lose"', ok: stLose === 'lose', hint: 'Проверь: elif lives <= 0: -> status = "lose"' },
      { label: 'В остальных случаях — status остаётся "play"', ok: stPlay === 'play', hint: 'Добавь else: -> status = "play"' },
    ];

    return {
      passed: checks.every((c) => c.ok),
      checks,
      runResult,
    };
  }

  if (topicId === 'bonus-combo') {
    const cleanBody = code
      .split('\n')
      .filter((l) => !/^\s*score\s*=\s*\d+/.test(l))
      .join('\n');
    let parsed = { points: 0, score: 35 };
    if (pyodide) {
      const probe = await runProbe(
        `score = 35\npoints = 10\n${cleanBody}\nimport json\nprint("__CB__=" + json.dumps({"points": points, "score": score}))`,
      );
      const line = probe.stdout.split('\n').find((ln) => ln.startsWith('__CB__='));
      if (line) {
        try {
          parsed = JSON.parse(line.slice(7));
        } catch {
          // ignore
        }
      }
    } else {
      const fb = runFallbackInterpreter(cleanBody, { score: 35, points: 10 });
      parsed = { points: Number(fb.env.points ?? 0), score: Number(fb.env.score ?? 35) };
    }

    const hasCond = /\bif\b[\s\S]*>=/.test(code);
    const hasBoost = parsed.points >= 20 && parsed.score > 35;

    const checks = [
      { label: 'Есть условие проверки score >= 30', ok: hasCond, hint: 'Напиши if score >= 30:' },
      { label: 'На комбо начисляется от 20 очков и score растёт', ok: hasBoost, hint: 'Задай points = 20 и сложи score = score + points' },
    ];
    const passed = checks.every((c) => c.ok);
    return {
      passed,
      checks,
      runResult,
      rulesPatch: passed ? { comboEnabled: true } : undefined,
    };
  }

  // bonus-random
  let phrases: string[] = [];
  let winText = '';
  if (pyodide) {
    const probe = await runProbe(
      `${code}\nimport json\n_p = locals().get("phrases", [])\nprint("__RND__=" + json.dumps({"phrases": _p if isinstance(_p, list) else [], "win_text": locals().get("win_text", "")}, ensure_ascii=False))`,
    );
    const line = probe.stdout.split('\n').find((ln) => ln.startsWith('__RND__='));
    if (line) {
      try {
        const parsed = JSON.parse(line.slice(8));
        if (Array.isArray(parsed.phrases)) {
          phrases = parsed.phrases.map((x: unknown) => String(x).trim()).filter(Boolean);
        }
        winText = String(parsed.win_text ?? '').trim();
      } catch {
        // ignore
      }
    }
  } else {
    const fb = baseRun as ReturnType<typeof runFallbackInterpreter>;
    if (Array.isArray(fb.env.phrases)) {
      phrases = fb.env.phrases.map((x) => String(x).trim()).filter(Boolean);
    }
    winText = String(fb.env.win_text ?? '').trim();
  }

  const hasRandomChoice = /\brandom\.choice\s*\(/.test(code);
  const checks = [
    { label: 'Список phrases содержит минимум 3 фразы', ok: phrases.length >= 3, hint: 'Например: phrases = ["Ура!", "Победа!", "Молодец!"]' },
    { label: 'Используется random.choice(...)', ok: hasRandomChoice, hint: 'Вызови random.choice(phrases)' },
    { label: 'Переменная win_text не пустая', ok: winText.length > 0 },
  ];
  const passed = checks.every((c) => c.ok);
  return {
    passed,
    checks,
    runResult,
    rulesPatch: passed ? { winMessage: winText, bonusMessages: phrases } : undefined,
  };
}
