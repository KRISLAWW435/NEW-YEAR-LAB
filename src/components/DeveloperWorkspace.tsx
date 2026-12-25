import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Download,
  FileArchive,
  Play,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import { PYTHON_TOPICS, REFLECTION_TAGS } from '../lib/curriculum';
import { PRESET_STYLES, decodeHudStyleToken, getStyleMeta } from '../lib/designGenerator';
import { buildPlayableGameHtml, downloadDeveloperGameZip, downloadTextFile } from '../lib/exportUtils';
import {
  ensurePyodide,
  runAndEvaluateTopic,
  subscribePyodideState,
  type PyodideLoadState,
} from '../lib/pyodideRunner';
import { resolveAssetUrl } from '../lib/storage';
import type {
  DeveloperState,
  DeveloperStepId,
  GameAssetKey,
  GameTestRun,
  LabProfile,
  PythonTopicId,
  ReflectionState,
  VisualStyleId,
} from '../types/lab';
import { GameCanvas, playLevelUpSound } from './GameCanvas';
import { PythonCodeEditor } from './dev/PythonCodeEditor';
import { ForkChoiceArt, LayerSandwichArt, VariableBoxArt, WinLoseScaleArt } from './duolingo/DuolingoArt';
import {
  DuolingoFrame,
  DuolingoOptionQuiz,
  DuolingoTileCodeBuilder,
} from './duolingo/DuolingoLessonParts';

interface DeveloperWorkspaceProps {
  step: DeveloperStepId;
  profile: LabProfile;
  developer: DeveloperState;
  reflection: ReflectionState;
  onGoStep: (step: DeveloperStepId) => void;
  onCompleteStepAndNext: (step: DeveloperStepId) => void;
  onUpdateDeveloper: (patch: Partial<DeveloperState>) => void;
  onUpdateTopicCode: (topicId: PythonTopicId, code: string) => void;
  onUpdateAsset: (key: GameAssetKey, patch: Partial<DeveloperState['assets'][GameAssetKey]>) => void;
  onUpdateReflection: (patch: Partial<ReflectionState>) => void;
}

const LAYER_UPLOAD_CARDS: Array<{ key: GameAssetKey; emoji: string; label: string }> = [
  { key: 'background', emoji: '🌌', label: '1. Фон' },
  { key: 'hero', emoji: '⛄', label: '2. Герой' },
  { key: 'gift', emoji: '🎁', label: '3. Подарок' },
  { key: 'obstacle', emoji: '❄️', label: '4. Льдинка' },
];

export function DeveloperWorkspace({
  step,
  profile,
  developer,
  reflection,
  onGoStep,
  onCompleteStepAndNext,
  onUpdateDeveloper,
  onUpdateTopicCode,
  onUpdateAsset,
  onUpdateReflection,
}: DeveloperWorkspaceProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [pyLoad, setPyLoad] = useState<PyodideLoadState>({
    status: 'idle',
    progress: 0,
    label: '',
  });
  const [showCustomEditor, setShowCustomEditor] = useState(false);
  const [runningCustom, setRunningCustom] = useState(false);
  const [customFeedback, setCustomFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenMsg, setTokenMsg] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  const assetUrls: Record<GameAssetKey, string> = {
    background: resolveAssetUrl(developer.assets.background, developer.designPresetId, 'A'),
    hero: resolveAssetUrl(developer.assets.hero, developer.designPresetId, 'A'),
    gift: resolveAssetUrl(developer.assets.gift, developer.designPresetId, 'A'),
    obstacle: resolveAssetUrl(developer.assets.obstacle, developer.designPresetId, 'A'),
  };

  useEffect(() => {
    setCardIndex(0);
    setShowCustomEditor(false);
    setCustomFeedback(null);
  }, [step]);

  useEffect(() => {
    const unsub = subscribePyodideState(setPyLoad);
    if (step >= 2) {
      ensurePyodide().catch(() => {});
    }
    return unsub;
  }, [step]);

  const updateCalibrationParam = (
    field: 'title' | 'lives' | 'speed' | 'target',
    nextRulesPatch: Partial<DeveloperState['rules']>,
  ) => {
    const mergedRules = { ...developer.rules, ...nextRulesPatch };
    const safeTitle = (mergedRules.title || 'Ловец подарков').replace(/"/g, "'");
    const nextVarsCode = [
      `title = "${safeTitle}"`,
      `lives = ${mergedRules.lives}`,
      `speed = ${mergedRules.speed}`,
      `target = ${mergedRules.targetScore}`,
      `print(title)`,
    ].join('\n');

    const nextCalibrated = {
      ...developer.calibratedVars,
      [field]: field === 'title' ? mergedRules.title.trim().length > 0 : true,
    };

    onUpdateDeveloper({
      rules: mergedRules,
      calibratedVars: nextCalibrated,
      topicCode: { ...developer.topicCode, vars: nextVarsCode },
      completedTopics: developer.completedTopics.includes('vars')
        ? developer.completedTopics
        : [...developer.completedTopics, 'vars'],
    });
  };

  const handleAssetUpload = (key: GameAssetKey, file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadErr('Нужен файл картинки (PNG, JPG или WebP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadErr('Файл слишком большой (максимум 8 МБ).');
      return;
    }
    setUploadErr(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAsset(key, {
          dataUrl: reader.result,
          source: 'upload',
          fileName: file.name,
        });
        playLevelUpSound();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectStudioPack = (styleId: VisualStyleId) => {
    const meta = getStyleMeta(styleId);
    onUpdateDeveloper({
      designPresetId: styleId,
      hudStyle: {
        hudTextColor: meta.defaultHudText,
        hudAccentColor: meta.defaultHudAccent,
        hudBgScrim: meta.defaultHudScrim,
      },
      assets: {
        background: { key: 'background', dataUrl: null, source: 'library', fileName: `studio_bg_${styleId}.png` },
        hero: { key: 'hero', dataUrl: null, source: 'library', fileName: 'studio_hero.png' },
        gift: { key: 'gift', dataUrl: null, source: 'library', fileName: 'studio_gift.png' },
        obstacle: { key: 'obstacle', dataUrl: null, source: 'library', fileName: 'studio_obstacle.png' },
      },
    });
  };

  const handleApplyToken = (raw: string) => {
    setTokenInput(raw);
    const parsed = decodeHudStyleToken(raw);
    if (parsed) {
      onUpdateDeveloper({ hudStyle: parsed });
      setTokenMsg('Цвета дизайнера применены!');
    } else if (raw.trim().length > 0) {
      setTokenMsg('Формат кода: NYL:#FFFFFF|#F4C914|1');
    } else {
      setTokenMsg(null);
    }
  };

  const recordRoundRun = (summary: { finalScore: number; livesLeft: number; outcome: 'win' | 'lose' }) => {
    const nextRun: GameTestRun = {
      id: `run-${Date.now()}`,
      label: `Раунд ${developer.testRuns.length + 1}`,
      speed: developer.rules.speed,
      targetScore: developer.rules.targetScore,
      finalScore: summary.finalScore,
      livesLeft: summary.livesLeft,
      outcome: summary.outcome,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    };
    if (summary.outcome === 'win') playLevelUpSound();
    onUpdateDeveloper({ testRuns: [...developer.testRuns, nextRun] });
  };

  const toggleTag = (tag: string) => {
    const exists = reflection.selectedTags.includes(tag);
    onUpdateReflection({
      selectedTags: exists
        ? reflection.selectedTags.filter((t) => t !== tag)
        : [...reflection.selectedTags, tag],
    });
  };

  const markTopicDone = (topicId: PythonTopicId, code: string, rulesPatch?: Partial<DeveloperState['rules']>) => {
    const completedTopics = developer.completedTopics.includes(topicId)
      ? developer.completedTopics
      : [...developer.completedTopics, topicId];
    onUpdateDeveloper({
      topicCode: { ...developer.topicCode, [topicId]: code },
      completedTopics,
      ...(rulesPatch ? { rules: { ...developer.rules, ...rulesPatch } } : {}),
    });
  };

  const handleRunCustomCode = async (topicId: PythonTopicId) => {
    setRunningCustom(true);
    const code = developer.topicCode[topicId] ?? '';
    const res = await runAndEvaluateTopic(topicId, code);
    setRunningCustom(false);
    if (res.passed) {
      markTopicDone(topicId, code, res.rulesPatch);
      playLevelUpSound();
      setCustomFeedback({ ok: true, text: 'Отлично! Твой код прошёл проверку!' });
    } else {
      const firstFail = res.checks.find((c) => !c.ok);
      setCustomFeedback({
        ok: false,
        text: res.runResult.friendlyError ?? firstFail?.hint ?? 'Проверь код и попробуй ещё раз.',
      });
    }
  };

  // =========================================================================
  // STEP 1: Старт (2 мини-карточки)
  // =========================================================================
  if (step === 1) {
    if (cardIndex === 0) {
      return (
        <DuolingoFrame
          cardIndex={0}
          totalCards={2}
          stepTag="Старт"
          mascotText="Дизайнер рисует 4 картинки, а ты оживляешь игру тремя правилами!"
          actionLabel="Понятно! Погнали"
          onAction={() => setCardIndex(1)}
        >
          <div className="py-4 space-y-5 text-center">
            <LayerSandwichArt />
            <div className="flex flex-wrap justify-center gap-2.5 text-[14px] font-bold text-[#182834]">
              <span className="rounded-xl bg-[#E1EFF6] px-3.5 py-2">① Настройки игры</span>
              <span className="rounded-xl bg-[#FDF5CC] px-3.5 py-2">② Что поймал (if)</span>
              <span className="rounded-xl bg-[#DCFCE7] px-3.5 py-2">③ Победа и конец</span>
            </div>
          </div>
        </DuolingoFrame>
      );
    }

    return (
      <DuolingoFrame
        cardIndex={1}
        totalCards={2}
        stepTag="Живой пример"
        mascotText="Сначала поиграй 5 секунд! Лови подарки и береги сердечки."
        onBack={() => setCardIndex(0)}
        actionLabel="Настроить свою игру"
        onAction={() => {
          onUpdateDeveloper({ introConfirmed: true });
          onCompleteStepAndNext(1);
        }}
      >
        <div className="flex justify-center py-1">
          <GameCanvas
            mode="play"
            assetUrls={assetUrls}
            rules={developer.rules}
            hudStyle={developer.hudStyle}
            compact
          />
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 2: Переменные (4 мини-карточки)
  // =========================================================================
  if (step === 2) {
    if (cardIndex === 0) {
      return (
        <DuolingoFrame
          cardIndex={0}
          totalCards={4}
          stepTag="Урок 1 · Переменные"
          mascotText="Переменная — это коробка. Знак = кладёт в неё число или слово в кавычках."
          onBack={() => onGoStep(1)}
          actionLabel="Проверить себя"
          onAction={() => setCardIndex(1)}
        >
          <div className="py-4">
            <VariableBoxArt />
          </div>
        </DuolingoFrame>
      );
    }

    if (cardIndex === 1) {
      return (
        <DuolingoOptionQuiz
          cardIndex={1}
          totalCards={4}
          stepTag="Мини-тест"
          question="Как правильно задать 3 жизни в Python?"
          options={[
            { id: 'a', code: 'lives = 3', label: 'Число без кавычек' },
            { id: 'b', code: 'lives = "3"', label: 'Число в кавычках' },
            { id: 'c', code: '3 = lives', label: 'Число слева' },
            { id: 'd', code: 'lives == 3', label: 'Два знака равно' },
          ]}
          correctId="a"
          correctHint="Верно! Имя слева, потом =, а число без кавычек."
          wrongHint="Подсказка: имя переменной слева, потом один знак =, а числа пишем без кавычек."
          onBack={() => setCardIndex(0)}
          onSolvedNext={() => setCardIndex(2)}
        />
      );
    }

    if (cardIndex === 2) {
      return (
        <DuolingoTileCodeBuilder
          cardIndex={2}
          totalCards={4}
          stepTag="Собери код"
          mascotText="Собери первые две строчки игры! Слова бери в кавычки."
          lines={[
            {
              parts: [
                { type: 'text', value: 'title = ' },
                { type: 'blank', value: 'titleVal' },
              ],
            },
            {
              parts: [
                { type: 'text', value: 'lives = ' },
                { type: 'blank', value: 'livesVal' },
              ],
            },
          ]}
          chips={[
            { id: 'c1', label: '"Снежок"', value: '"Снежок"' },
            { id: 'c2', label: '3', value: '3' },
            { id: 'c3', label: 'Снежок', value: 'Снежок' },
            { id: 'c4', label: '"три"', value: '"три"' },
          ]}
          correctByBlank={{
            titleVal: ['"Снежок"'],
            livesVal: ['3'],
          }}
          correctHint="Супер! Имя — в кавычках, жизни — числом!"
          wrongHint={'Имя игры обязательно в кавычках ("Снежок"), а жизни — просто число 3.'}
          onBack={() => setCardIndex(1)}
          onSolvedNext={() => setCardIndex(3)}
        />
      );
    }

    // Card 3: Clean Cockpit + Live Preview (Zero flip-card confusion!)
    const safeTitle = (developer.rules.title || 'Ловец подарков').replace(/"/g, "'");
    const targetPct = Math.min(100, Math.round((developer.rules.targetScore / 120) * 100));

    return (
      <DuolingoFrame
        cardIndex={3}
        totalCards={4}
        stepTag="Твоя настройка"
        mascotText="Покрути ручки слева и оживи свою игру справа!"
        onBack={() => setCardIndex(2)}
        actionLabel="Готово! К развилке if"
        onAction={() => onCompleteStepAndNext(2)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3">
            {/* Title */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <span className="text-[15px] font-bold text-[#182834] shrink-0">🏷️ Имя игры</span>
              <input
                type="text"
                value={developer.rules.title}
                maxLength={22}
                onChange={(e) => updateCalibrationParam('title', { title: e.target.value })}
                placeholder="Снежок"
                className="w-full sm:w-56 rounded-xl border-2 border-[#C6DAE6] bg-white px-3 py-2 text-[15px] font-bold text-[#182834]"
              />
            </div>

            {/* Lives */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-3.5 flex items-center justify-between gap-3">
              <span className="text-[15px] font-bold text-[#182834]">❤️ Жизни</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Уменьшить жизни"
                  onClick={() =>
                    updateCalibrationParam('lives', { lives: Math.max(1, developer.rules.lives - 1) })
                  }
                  className="h-9 w-9 rounded-xl border-2 border-b-4 border-[#C6DAE6] bg-white text-[18px] font-extrabold text-[#182834] cursor-pointer active:translate-y-0.5 active:border-b-2"
                >
                  −
                </button>
                <span className="min-w-[84px] text-center text-[18px]" aria-label={`Жизни: ${developer.rules.lives}`}>
                  {'❤️'.repeat(developer.rules.lives)}
                </span>
                <button
                  type="button"
                  aria-label="Увеличить жизни"
                  onClick={() =>
                    updateCalibrationParam('lives', { lives: Math.min(5, developer.rules.lives + 1) })
                  }
                  className="h-9 w-9 rounded-xl border-2 border-b-4 border-[#C6DAE6] bg-white text-[18px] font-extrabold text-[#182834] cursor-pointer active:translate-y-0.5 active:border-b-2"
                >
                  +
                </button>
              </div>
            </div>

            {/* Speed */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[15px] font-bold text-[#182834]">
                <span>🐇 Скорость</span>
                <span className="font-mono text-[#048085]">{developer.rules.speed}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[18px]" aria-hidden="true">🐢</span>
                <input
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={developer.rules.speed}
                  aria-label="Скорость героя"
                  onChange={(e) => updateCalibrationParam('speed', { speed: Number(e.target.value) })}
                  className="flex-1 accent-[#06B8BE] cursor-pointer"
                />
                <span className="text-[18px]" aria-hidden="true">🚀</span>
              </div>
            </div>

            {/* Target */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-bold text-[#182834]">🏆 Очков для победы</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateCalibrationParam('target', {
                        targetScore: Math.max(20, developer.rules.targetScore - 10),
                      })
                    }
                    className="rounded-xl border-2 border-b-4 border-[#C6DAE6] bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#182834] cursor-pointer"
                  >
                    −10
                  </button>
                  <span className="min-w-[44px] text-center font-mono text-[16px] font-extrabold text-[#9A6700]">
                    {developer.rules.targetScore}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCalibrationParam('target', {
                        targetScore: Math.min(120, developer.rules.targetScore + 10),
                      })
                    }
                    className="rounded-xl border-2 border-b-4 border-[#C6DAE6] bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#182834] cursor-pointer"
                  >
                    +10
                  </button>
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#DCE8F0] overflow-hidden">
                <div className="h-full bg-[#F4C914] transition-all duration-300" style={{ width: `${targetPct}%` }} />
              </div>
            </div>

            {/* Compact 4-line Python mirror */}
            <pre className="rounded-2xl bg-[#182834] px-4 py-3 font-mono text-[13.5px] leading-relaxed text-[#E5F2F6] overflow-x-auto m-0">
              {`title = "${safeTitle}"\nlives = ${developer.rules.lives}\nspeed = ${developer.rules.speed}\ntarget = ${developer.rules.targetScore}`}
            </pre>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <GameCanvas
              mode="demo"
              assetUrls={assetUrls}
              rules={developer.rules}
              hudStyle={developer.hudStyle}
              compact
            />
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 3: if / elif (4 мини-карточки)
  // =========================================================================
  if (step === 3) {
    if (cardIndex === 0) {
      return (
        <DuolingoFrame
          cardIndex={0}
          totalCards={4}
          stepTag="Урок 2 · if / elif"
          mascotText="Развилка в игре: if ловит подарок (+10), а elif ловит льдинку (-1 сердце)!"
          onBack={() => onGoStep(2)}
          actionLabel="Дальше"
          onAction={() => setCardIndex(1)}
        >
          <div className="py-4">
            <ForkChoiceArt />
          </div>
        </DuolingoFrame>
      );
    }

    if (cardIndex === 1) {
      return (
        <DuolingoOptionQuiz
          cardIndex={1}
          totalCards={4}
          stepTag="Мини-тест"
          question="Какой знак ставят внутри if, чтобы проверить равенство?"
          options={[
            { id: 'eq2', code: '==', label: 'Двойное равно (сравнить)' },
            { id: 'eq1', code: '=', label: 'Одинарное равно (положить)' },
            { id: 'gt', code: '>', label: 'Знак больше' },
            { id: 'col', code: ':', label: 'Двоеточие' },
          ]}
          correctId="eq2"
          correctHint="В точку! Двойное == проверяет «точно ли это подарок?»."
          wrongHint="Одинарное = кладёт значение в коробку, а сравнивает двойное ==."
          onBack={() => setCardIndex(0)}
          onSolvedNext={() => setCardIndex(2)}
        />
      );
    }

    if (cardIndex === 2) {
      return (
        <DuolingoTileCodeBuilder
          cardIndex={2}
          totalCards={4}
          stepTag="Собери правило"
          mascotText="Научи героя отличать подарок от льдинки!"
          lines={[
            {
              parts: [
                { type: 'text', value: 'if item == ' },
                { type: 'blank', value: 'giftName' },
                { type: 'text', value: ':' },
              ],
            },
            {
              indent: 4,
              parts: [
                { type: 'text', value: 'score = score + ' },
                { type: 'blank', value: 'giftPts' },
              ],
            },
            {
              parts: [{ type: 'text', value: 'elif item == "ice":' }],
            },
            {
              indent: 4,
              parts: [
                { type: 'text', value: 'lives = lives - ' },
                { type: 'blank', value: 'icePen' },
              ],
            },
          ]}
          chips={[
            { id: 'g', label: '"gift"', value: '"gift"' },
            { id: 'p10', label: '10', value: '10' },
            { id: 'l1', label: '1', value: '1' },
            { id: 'ice', label: '"ice"', value: '"ice"' },
            { id: 'p50', label: '50', value: '50' },
          ]}
          correctByBlank={{
            giftName: ['"gift"'],
            giftPts: ['10', '50'],
            icePen: ['1'],
          }}
          correctHint="Ура! Python проверил код: подарок даёт очки, а льдинка отнимает жизнь."
          wrongHint={'Выбери "gift" для подарка, 10 для очков и 1 для потери жизни.'}
          onBack={() => setCardIndex(1)}
          onVerifyWithPython={async (snippet) => {
            const fullCode = `item = "gift"\nscore = 0\nlives = 3\n\n${snippet}\n\nprint("SCORE=", score, "LIVES=", lives)`;
            const res = await runAndEvaluateTopic('collision', fullCode);
            if (res.passed) {
              markTopicDone('collision', fullCode, res.rulesPatch);
              return { ok: true };
            }
            const fail = res.checks.find((c) => !c.ok);
            return { ok: false, hint: fail?.hint ?? res.runResult.friendlyError ?? undefined };
          }}
          onSolvedNext={() => setCardIndex(3)}
        />
      );
    }

    // Card 3: Ready + Optional live tweak
    const topicCollision = PYTHON_TOPICS.find((t) => t.id === 'collision')!;
    return (
      <DuolingoFrame
        cardIndex={3}
        totalCards={4}
        stepTag="Проверка в игре"
        mascotText="Правила работают! Можешь сразу идти дальше или поменять цифры в коде."
        mascotMood="cheer"
        onBack={() => setCardIndex(2)}
        actionLabel="Далее · Победа и проигрыш"
        onAction={() => onCompleteStepAndNext(3)}
        secondaryAction={
          <button
            type="button"
            onClick={() => setShowCustomEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6DAE6] bg-white px-3.5 py-2 text-[13px] font-bold text-[#182834] cursor-pointer"
          >
            <Code2 className="h-4 w-4 text-[#048085]" aria-hidden="true" />
            {showCustomEditor ? 'Скрыть редактор' : 'Изменить очки в коде'}
          </button>
        }
      >
        <div className="space-y-4">
          {showCustomEditor ? (
            <div className="space-y-3 animate-lab-pop">
              <PythonCodeEditor
                value={developer.topicCode.collision || topicCollision.solutionCode}
                onChange={(val) => onUpdateTopicCode('collision', val)}
                onRunShortcut={() => handleRunCustomCode('collision')}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={runningCustom}
                  onClick={() => handleRunCustomCode('collision')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#182834] px-4 py-2 text-[13.5px] font-bold text-white cursor-pointer"
                >
                  <Play className="h-4 w-4 text-[#06B8BE]" aria-hidden="true" />
                  {runningCustom ? 'Запускаю...' : 'Проверить свой код'}
                </button>
                {pyLoad.status === 'loading' && (
                  <span className="text-[12.5px] font-semibold text-[#048085]">{pyLoad.label}</span>
                )}
                {customFeedback && (
                  <span
                    className={`text-[13.5px] font-bold ${
                      customFeedback.ok ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {customFeedback.text}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <GameCanvas
                mode="play"
                assetUrls={assetUrls}
                rules={developer.rules}
                hudStyle={developer.hudStyle}
                compact
              />
            </div>
          )}
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 4: Победа и проигрыш (3 мини-карточки)
  // =========================================================================
  if (step === 4) {
    if (cardIndex === 0) {
      return (
        <DuolingoFrame
          cardIndex={0}
          totalCards={3}
          stepTag="Урок 3 · Финал игры"
          mascotText="Как игра понимает, когда победа? Очки догнали цель — win! Ноль жизней — lose!"
          onBack={() => onGoStep(3)}
          actionLabel="Проверить знаки"
          onAction={() => setCardIndex(1)}
        >
          <div className="py-4">
            <WinLoseScaleArt />
          </div>
        </DuolingoFrame>
      );
    }

    if (cardIndex === 1) {
      return (
        <DuolingoOptionQuiz
          cardIndex={1}
          totalCards={3}
          stepTag="Мини-тест"
          question="Какой знак означает «больше или равно»?"
          options={[
            { id: 'ge', code: '>=', label: 'Больше или равно' },
            { id: 'le', code: '<=', label: 'Меньше или равно' },
            { id: 'eq', code: '==', label: 'Точно равно' },
            { id: 'ne', code: '!=', label: 'Не равно' },
          ]}
          correctId="ge"
          correctHint="Правильно! score >= target значит «очков хватило для победы!»."
          wrongHint="Знак > смотрит клювом влево: «больше или равно» это >=."
          onBack={() => setCardIndex(0)}
          onSolvedNext={() => setCardIndex(2)}
        />
      );
    }

    return (
      <DuolingoTileCodeBuilder
        cardIndex={2}
        totalCards={3}
        stepTag="Собери финал"
        mascotText="Задай условия победы, проигрыша и продолжения игры!"
        lines={[
          {
            parts: [{ type: 'text', value: 'if score >= target:' }],
          },
          {
            indent: 4,
            parts: [
              { type: 'text', value: 'status = ' },
              { type: 'blank', value: 'stWin' },
            ],
          },
          {
            parts: [
              { type: 'text', value: 'elif lives ' },
              { type: 'blank', value: 'cmpLose' },
              { type: 'text', value: ' 0:' },
            ],
          },
          {
            indent: 4,
            parts: [{ type: 'text', value: 'status = "lose"' }],
          },
          {
            parts: [{ type: 'text', value: 'else:' }],
          },
          {
            indent: 4,
            parts: [
              { type: 'text', value: 'status = ' },
              { type: 'blank', value: 'stPlay' },
            ],
          },
        ]}
        chips={[
          { id: 'win', label: '"win"', value: '"win"' },
          { id: 'le', label: '<=', value: '<=' },
          { id: 'play', label: '"play"', value: '"play"' },
          { id: 'ge', label: '>=', value: '>=' },
          { id: 'lose', label: '"lose"', value: '"lose"' },
        ]}
        correctByBlank={{
          stWin: ['"win"'],
          cmpLose: ['<='],
          stPlay: ['"play"'],
        }}
        correctHint="Блестяще! Логика Python полностью готова!"
        wrongHint={'Для победы поставь "win", для проверки нуля жизней <=, а в else: "play".'}
        onBack={() => setCardIndex(1)}
        onVerifyWithPython={async (snippet) => {
          const fullCode = `score = 50\ntarget = 50\nlives = 3\nstatus = "play"\n\n${snippet}\n\nprint("STATUS=", status)`;
          const res = await runAndEvaluateTopic('winlose', fullCode);
          if (res.passed) {
            markTopicDone('winlose', fullCode, res.rulesPatch);
            return { ok: true };
          }
          const fail = res.checks.find((c) => !c.ok);
          return { ok: false, hint: fail?.hint ?? res.runResult.friendlyError ?? undefined };
        }}
        onSolvedNext={() => onCompleteStepAndNext(4)}
      />
    );
  }

  // =========================================================================
  // STEP 5: Картинки от дизайнера
  // =========================================================================
  if (step === 5) {
    return (
      <DuolingoFrame
        cardIndex={0}
        totalCards={1}
        stepTag="Сборка графики"
        mascotText="Выбери тему студии или загрузи 4 картинки от дизайнера!"
        onBack={() => onGoStep(4)}
        actionLabel="Далее · Живой тест"
        onAction={() => onCompleteStepAndNext(5)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-4">
            {/* 3 Studio Presets */}
            <div className="grid grid-cols-3 gap-2">
              {PRESET_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStudioPack(st.id)}
                  className={`rounded-2xl border-2 border-b-4 p-2.5 text-center transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                    developer.designPresetId === st.id
                      ? 'border-[#06B8BE] bg-[#E1EFF6] text-[#182834]'
                      : 'border-[#DCE8F0] bg-white text-[#546775] hover:bg-[#F4F9FC]'
                  }`}
                >
                  <span className="block text-[13px] font-extrabold text-[#182834]">{st.title}</span>
                </button>
              ))}
            </div>

            {/* 4 Clean Upload Cards */}
            <div className="grid grid-cols-2 gap-3">
              {LAYER_UPLOAD_CARDS.map((slot) => {
                const uploaded = developer.assets[slot.key].source === 'upload';
                return (
                  <label
                    key={slot.key}
                    className={`rounded-2xl border-2 p-3.5 flex items-center gap-3 cursor-pointer transition-colors ${
                      uploaded
                        ? 'border-[#22C55E] bg-[#DCFCE7]/50'
                        : 'border-dashed border-[#C6DAE6] bg-[#F8FBFD] hover:border-[#06B8BE]'
                    }`}
                  >
                    <span className="text-[24px]" aria-hidden="true">{slot.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-bold text-[#182834]">{slot.label}</p>
                      <p className="text-[12px] font-semibold text-[#048085] inline-flex items-center gap-1">
                        <Upload className="h-3 w-3" aria-hidden="true" />
                        {uploaded ? 'Загружено ✓' : 'Загрузить PNG'}
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => handleAssetUpload(slot.key, e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                );
              })}
            </div>
            {uploadErr && <p className="text-[13px] font-semibold text-[#B91C1C]">{uploadErr}</p>}

            {/* Optional Style Token from Designer */}
            <div className="rounded-2xl border border-[#DCE8F0] bg-[#F4F9FC] p-3 flex flex-wrap items-center gap-2.5">
              <span className="text-[13px] font-bold text-[#182834]">Код цвета от дизайнера:</span>
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => handleApplyToken(e.target.value)}
                placeholder="NYL:#FFFFFF|#F4C914|1"
                className="flex-1 min-w-[180px] rounded-xl border border-[#C6DAE6] bg-white px-3 py-1.5 font-mono text-[12.5px] text-[#182834]"
              />
              {tokenMsg && <span className="text-[12px] font-bold text-[#048085]">{tokenMsg}</span>}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <GameCanvas
              mode="demo"
              assetUrls={assetUrls}
              rules={developer.rules}
              hudStyle={developer.hudStyle}
              compact
            />
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 6: Живой тест + быстрые суперсилы
  // =========================================================================
  if (step === 6) {
    const runsCount = developer.testRuns.length;
    const bonusComboOn = developer.rules.comboEnabled;
    const bonusRandomOn = developer.rules.bonusMessages.length > 1;

    return (
      <DuolingoFrame
        cardIndex={0}
        totalCards={1}
        stepTag={`Тест: ${Math.min(2, runsCount)} / 2 раунда`}
        mascotText="Сыграй пару раундов до победы или конца! А если хочешь — включи суперсилы."
        mascotMood={runsCount >= 1 ? 'cheer' : 'happy'}
        onBack={() => onGoStep(5)}
        actionLabel="К выпуску игры!"
        onAction={() => onCompleteStepAndNext(6)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 flex justify-center">
            <GameCanvas
              mode="play"
              assetUrls={assetUrls}
              rules={developer.rules}
              hudStyle={developer.hudStyle}
              compact
              onRoundFinish={recordRoundRun}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            {/* 2 Clean Trophy Slots */}
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((idx) => {
                const run = developer.testRuns[idx];
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border-2 p-4 text-center space-y-1 ${
                      run
                        ? 'border-[#22C55E] bg-[#DCFCE7]/60'
                        : 'border-dashed border-[#C6DAE6] bg-[#F8FBFD]'
                    }`}
                  >
                    <Trophy
                      className={`h-6 w-6 mx-auto ${run ? 'text-[#15803D]' : 'text-[#9EB3C2]'}`}
                      aria-hidden="true"
                    />
                    <p className="text-[14px] font-extrabold text-[#182834]">Раунд {idx + 1}</p>
                    <p className="text-[12.5px] font-semibold text-[#546775]">
                      {run
                        ? `${run.outcome === 'win' ? 'Победа!' : 'Конец'} · ${run.finalScore} очк.`
                        : 'Ещё не сыгран'}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* 2 Simple Bonus Powerups */}
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#182834]">
                <Sparkles className="h-4 w-4 text-[#F4C914]" aria-hidden="true" />
                Бонус-суперсилы (по желанию):
              </p>

              <button
                type="button"
                onClick={() => {
                  const next = !bonusComboOn;
                  if (next) playLevelUpSound();
                  onUpdateDeveloper({
                    rules: { ...developer.rules, comboEnabled: next },
                  });
                }}
                className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left flex items-center justify-between gap-3 transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                  bonusComboOn
                    ? 'border-[#06B8BE] bg-[#E1EFF6] text-[#182834]'
                    : 'border-[#DCE8F0] bg-white text-[#394B59]'
                }`}
              >
                <div>
                  <p className="text-[14.5px] font-extrabold">⚡ Комбо ×2 после 30 очков</p>
                  <p className="font-mono text-[12px] text-[#048085]">if score &gt;= 30: points = 20</p>
                </div>
                <span className="text-[13px] font-extrabold">{bonusComboOn ? 'ВКЛ ✓' : 'Включить'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !bonusRandomOn;
                  if (next) playLevelUpSound();
                  onUpdateDeveloper({
                    rules: {
                      ...developer.rules,
                      bonusMessages: next
                        ? ['Все подарки спасены!', 'С Новым годом, чемпион!', 'Идеальная реакция!']
                        : ['Ура! Все подарки пойманы!'],
                    },
                  });
                }}
                className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left flex items-center justify-between gap-3 transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                  bonusRandomOn
                    ? 'border-[#F4C914] bg-[#FDF5CC]/80 text-[#182834]'
                    : 'border-[#DCE8F0] bg-white text-[#394B59]'
                }`}
              >
                <div>
                  <p className="text-[14.5px] font-extrabold">🎲 Случайные фразы победы</p>
                  <p className="font-mono text-[12px] text-[#9A6700]">random.choice(phrases)</p>
                </div>
                <span className="text-[13px] font-extrabold">{bonusRandomOn ? 'ВКЛ ✓' : 'Включить'}</span>
              </button>
            </div>
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 7: Выпуск!
  // =========================================================================
  const combinedPythonScript = [
    '# NEW YEAR LAB — Логика игры "Ловец подарков"',
    developer.topicCode.vars,
    '',
    developer.topicCode.collision,
    '',
    developer.topicCode.winlose,
  ].join('\n');

  const playableHtml = buildPlayableGameHtml({
    rules: developer.rules,
    hudStyle: developer.hudStyle,
    assetUrls,
    authorName: profile.name,
  });

  const handleDownloadZip = async () => {
    setZipBusy(true);
    try {
      await downloadDeveloperGameZip({
        pythonScript: combinedPythonScript,
        gameHtml: playableHtml,
        assetUrls,
        authorName: profile.name,
      });
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <DuolingoFrame
      cardIndex={0}
      totalCards={1}
      stepTag="Финиш! 🎄"
      mascotText={`Ура, ${profile.name}! Игра «${developer.rules.title}» полностью готова!`}
      mascotMood="cheer"
      onBack={() => onGoStep(6)}
      feedbackStatus="correct"
      feedbackTitle="Все миссии пройдены!"
      feedbackHint="Скачай свою игру и покажи друзьям."
      actionLabel="Скачать игру (HTML)"
      onAction={() => downloadTextFile(playableHtml, 'new-year-game.html', 'text/html;charset=utf-8')}
      secondaryAction={
        <button
          type="button"
          disabled={zipBusy}
          onClick={handleDownloadZip}
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#182834] bg-[#182834] px-4 py-2.5 text-[14px] font-bold text-white hover:bg-[#101C24] cursor-pointer"
        >
          <FileArchive className="h-4 w-4 text-[#F4C914]" aria-hidden="true" />
          {zipBusy ? 'Собираю...' : 'Скачать всё + Python (ZIP)'}
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 flex justify-center">
          <GameCanvas
            mode="play"
            assetUrls={assetUrls}
            rules={developer.rules}
            hudStyle={developer.hudStyle}
            compact
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => downloadTextFile(playableHtml, 'new-year-game.html', 'text/html;charset=utf-8')}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#048085] bg-[#06B8BE] px-4 py-2.5 text-[14px] font-extrabold text-[#0E2429] cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Скачать game.html
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(combinedPythonScript, 'game_logic.py', 'text/x-python;charset=utf-8')}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#C6DAE6] bg-white px-4 py-2.5 text-[14px] font-bold text-[#182834] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 text-[#048085]" aria-hidden="true" />
              Код Python (.py)
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-[14px] font-bold text-[#182834]">Что получилось сегодня?</p>
            <div className="flex flex-wrap gap-2">
              {REFLECTION_TAGS.map((tag) => {
                const active = reflection.selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-2xl border-2 px-3.5 py-2 text-[13.5px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#06B8BE] bg-[#E1EFF6] text-[#182834]'
                        : 'border-[#DCE8F0] bg-white text-[#546775]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DuolingoFrame>
  );
}
