import { useMemo, useRef } from 'react';

interface PythonCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRunShortcut?: () => void;
}

const PY_KEYWORDS = new Set([
  'if', 'elif', 'else', 'def', 'return', 'for', 'in', 'while', 'True', 'False', 'None', 'and', 'or', 'not',
]);
const PY_BUILTINS = new Set(['print', 'len', 'str', 'int', 'input']);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightPythonLine(line: string): string {
  // Single-pass lightweight tokenizer for comments, strings, identifiers, numbers, and operators
  const tokenRegex = /(#.*$)|("[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*')|(\b[A-Za-z_]\w*\b)|(\b\d+\b)|(==|!=|<=|>=)/gm;
  let result = '';
  let lastIndex = 0;

  for (const match of line.matchAll(tokenRegex)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      result += escapeHtml(line.slice(lastIndex, idx));
    }
    const [full, comment, str, word, num, op] = match;
    if (comment) {
      result += `<span style="color:#6E8290;font-style:italic">${escapeHtml(comment)}</span>`;
    } else if (str) {
      result += `<span style="color:#0B7A5C">${escapeHtml(str)}</span>`;
    } else if (word) {
      if (PY_KEYWORDS.has(word)) {
        result += `<span style="color:#9B3D12;font-weight:600">${escapeHtml(word)}</span>`;
      } else if (PY_BUILTINS.has(word)) {
        result += `<span style="color:#047D82;font-weight:600">${escapeHtml(word)}</span>`;
      } else {
        result += escapeHtml(word);
      }
    } else if (num) {
      result += `<span style="color:#7C4A03">${escapeHtml(num)}</span>`;
    } else if (op) {
      result += `<span style="color:#047D82;font-weight:600">${escapeHtml(op)}</span>`;
    } else {
      result += escapeHtml(full);
    }
    lastIndex = idx + full.length;
  }

  if (lastIndex < line.length) {
    result += escapeHtml(line.slice(lastIndex));
  }
  return result || ' ';
}

export function PythonCodeEditor({ value, onChange, onRunShortcut }: PythonCodeEditorProps) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const lines = useMemo(() => value.split('\n'), [value]);
  const highlightedHtml = useMemo(
    () => lines.map(highlightPythonLine).join('\n') + '\n',
    [lines],
  );

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunShortcut?.();
      return;
    }

    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    if (e.key === 'Tab') {
      e.preventDefault();
      const next = value.slice(0, start) + '    ' + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4;
      });
    } else if (e.key === 'Enter') {
      const before = value.slice(0, start);
      const currentLine = before.split('\n').pop() ?? '';
      const leadingSpaces = currentLine.match(/^(\s*)/)?.[1] ?? '';
      const extraIndent = currentLine.trimEnd().endsWith(':') ? '    ' : '';
      const insert = '\n' + leadingSpaces + extraIndent;
      e.preventDefault();
      const next = value.slice(0, start) + insert + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + insert.length;
      });
    }
  };

  return (
    <div className="relative flex w-full h-[360px] rounded-xl border border-[#D7E4EC] bg-[#F8FBFD] overflow-hidden font-mono text-[15px] leading-[1.65]">
      {/* Line numbers gutter */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-12 shrink-0 select-none overflow-hidden border-r border-[#DCE7EE] bg-[#EDF4F8] py-4 pr-3 text-right text-[#6E8290] tabular-nums"
      >
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>

      {/* Overlay syntax highlighter + editable textarea */}
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-4 font-mono text-[15px] leading-[1.65] text-[#26313B]"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Текстовый редактор Python"
          className="relative z-10 h-full w-full resize-none border-0 bg-transparent p-4 font-mono text-[15px] leading-[1.65] text-transparent caret-[#26313B] outline-none whitespace-pre overflow-auto"
        />
      </div>
    </div>
  );
}
