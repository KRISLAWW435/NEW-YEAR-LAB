import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { playLevelUpSound } from '../GameCanvas';
import { SnowmanMascot } from './DuolingoArt';

export type CheckFeedbackStatus = 'idle' | 'correct' | 'wrong';

interface DuolingoFrameProps {
  cardIndex: number;
  totalCards: number;
  mascotText: string;
  mascotMood?: 'happy' | 'cheer' | 'think';
  /** If provided, shown above/beside back button */
  stepTag?: string;
  onBack?: () => void;
  /** Bottom bar state */
  feedbackStatus?: CheckFeedbackStatus;
  feedbackTitle?: string;
  feedbackHint?: string;
  actionLabel: string;
  actionDisabled?: boolean;
  actionBusy?: boolean;
  onAction: () => void;
  secondaryAction?: React.ReactNode;
  children: React.ReactNode;
}

const CONFETTI_PIECES = [
  { tx: '-36px', ty: '-44px', rot: '-130deg', color: '#F4C914' },
  { tx: '-14px', ty: '-54px', rot: '90deg', color: '#06B8BE' },
  { tx: '14px', ty: '-52px', rot: '-90deg', color: '#FB3B5B' },
  { tx: '38px', ty: '-40px', rot: '140deg', color: '#58CC02' },
  { tx: '-24px', ty: '-26px', rot: '70deg', color: '#38BDF8' },
  { tx: '26px', ty: '-28px', rot: '-110deg', color: '#F4C914' },
];

export function DuolingoFrame({
  cardIndex,
  totalCards,
  mascotText,
  mascotMood = 'happy',
  stepTag,
  onBack,
  feedbackStatus = 'idle',
  feedbackTitle,
  feedbackHint,
  actionLabel,
  actionDisabled = false,
  actionBusy = false,
  onAction,
  secondaryAction,
  children,
}: DuolingoFrameProps) {
  const safeTotal = Math.max(1, totalCards);
  const progressPct = Math.round(((cardIndex + 1) / safeTotal) * 100);

  const resolvedMood =
    feedbackStatus === 'correct'
      ? 'cheer'
      : feedbackStatus === 'wrong'
        ? 'think'
        : mascotMood;

  return (
    <div className="max-w-[980px] mx-auto rounded-3xl border-2 border-[#D0E1EC] bg-white shadow-sm overflow-hidden">
      {/* Minimal Duolingo Top Progress Header */}
      <div className="px-5 sm:px-7 pt-5 pb-3 flex items-center gap-3.5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Назад"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#DCE8F0] bg-[#F4F9FC] text-[#546775] hover:text-[#182834] hover:bg-[#E1EFF6] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="h-10 w-2 shrink-0" aria-hidden="true" />
        )}

        <div className="flex-1 flex items-center gap-3 min-w-0">
          <div className="relative h-4 flex-1 rounded-full bg-[#E6F1F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#06B8BE] transition-all duration-300 relative"
              style={{ width: `${progressPct}%` }}
            >
              <div className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/35" />
            </div>
          </div>
          <span className="text-[13px] font-extrabold text-[#546775] tabular-nums shrink-0">
            {cardIndex + 1} / {safeTotal}
          </span>
        </div>

        {stepTag && (
          <span className="hidden sm:inline-flex items-center rounded-xl bg-[#FDF5CC] border border-[#F4C914]/70 px-3 py-1 text-[12.5px] font-bold text-[#9A6700] shrink-0">
            {stepTag}
          </span>
        )}
      </div>

      {/* Mascot Speech Bubble */}
      <div className="px-5 sm:px-8 pb-4">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <SnowmanMascot mood={resolvedMood} className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />
          <div className="relative flex-1 rounded-2xl border-2 border-[#D0E1EC] bg-[#F8FBFD] px-4 py-3 text-[16px] sm:text-[18px] font-bold leading-snug text-[#182834]">
            {mascotText}
          </div>
        </div>
      </div>

      {/* Main Single-Focus Stage */}
      <div className="px-5 sm:px-8 pb-6 pt-1">{children}</div>

      {/* Duolingo 3D Tactile Bottom Check/Next Bar */}
      <div
        className={`px-5 sm:px-8 py-4 border-t-2 transition-colors ${
          feedbackStatus === 'correct'
            ? 'bg-[#DCFCE7] border-[#86EFAC]'
            : feedbackStatus === 'wrong'
              ? 'bg-[#FEE2E2] border-[#FCA5A5]'
              : 'bg-[#F4F9FC] border-[#DCE8F0]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {feedbackStatus === 'correct' && (
              <>
                <CheckCircle2 className="h-8 w-8 text-[#15803D] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[16px] font-extrabold text-[#14532D]">
                    {feedbackTitle ?? 'Отлично! Верно!'}
                  </p>
                  {feedbackHint && (
                    <p className="text-[13px] font-medium text-[#166534]">{feedbackHint}</p>
                  )}
                </div>
              </>
            )}

            {feedbackStatus === 'wrong' && (
              <>
                <XCircle className="h-8 w-8 text-[#B91C1C] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[16px] font-extrabold text-[#7F1D1D]">
                    {feedbackTitle ?? 'Почти! Попробуй ещё раз'}
                  </p>
                  {feedbackHint && (
                    <p className="text-[13px] font-medium text-[#991B1B]">{feedbackHint}</p>
                  )}
                </div>
              </>
            )}

            {feedbackStatus === 'idle' && secondaryAction}
          </div>

          <div className="relative inline-flex ml-auto">
            {feedbackStatus === 'correct' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {CONFETTI_PIECES.map((p, idx) => (
                  <span
                    key={idx}
                    className="confetti-piece absolute h-2.5 w-2.5 rounded-sm"
                    style={
                      {
                        backgroundColor: p.color,
                        '--tx': p.tx,
                        '--ty': p.ty,
                        '--rot': p.rot,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={actionDisabled || actionBusy}
              onClick={onAction}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[15.5px] font-extrabold tracking-wide transition-all cursor-pointer border-b-4 active:border-b-2 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed disabled:active:translate-y-0 ${
                feedbackStatus === 'correct'
                  ? 'bg-[#22C55E] border-[#15803D] text-white hover:bg-[#16A34A]'
                  : feedbackStatus === 'wrong'
                    ? 'bg-[#EF4444] border-[#B91C1C] text-white hover:bg-[#DC2626]'
                    : 'bg-[#06B8BE] border-[#048085] text-[#0E2429] hover:bg-[#05A8AE]'
              }`}
            >
              {actionBusy ? (
                'Проверяю...'
              ) : (
                <>
                  <span>{actionLabel}</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface QuizOption {
  id: string;
  emoji?: string;
  code?: string;
  label: string;
}

interface DuolingoOptionQuizProps {
  question: string;
  options: QuizOption[];
  correctId: string;
  correctHint: string;
  wrongHint: string;
  cardIndex: number;
  totalCards: number;
  stepTag?: string;
  onBack?: () => void;
  onSolvedNext: () => void;
}

export function DuolingoOptionQuiz({
  question,
  options,
  correctId,
  correctHint,
  wrongHint,
  cardIndex,
  totalCards,
  stepTag,
  onBack,
  onSolvedNext,
}: DuolingoOptionQuizProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<CheckFeedbackStatus>('idle');

  const handleSelect = (id: string) => {
    if (status === 'correct') return;
    setSelectedId(id);
    if (status === 'wrong') setStatus('idle');
  };

  const handleAction = () => {
    if (status === 'correct') {
      onSolvedNext();
      return;
    }
    if (!selectedId) return;
    if (selectedId === correctId) {
      setStatus('correct');
      playLevelUpSound();
    } else {
      setStatus('wrong');
    }
  };

  return (
    <DuolingoFrame
      cardIndex={cardIndex}
      totalCards={totalCards}
      stepTag={stepTag}
      mascotText={question}
      onBack={onBack}
      feedbackStatus={status}
      feedbackTitle={status === 'correct' ? 'Точно в цель!' : 'Не совсем так'}
      feedbackHint={status === 'correct' ? correctHint : wrongHint}
      actionLabel={status === 'correct' ? 'Далее' : 'Проверить'}
      actionDisabled={!selectedId}
      onAction={handleAction}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 py-2">
        {options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          const isCorrectCard = status === 'correct' && opt.id === correctId;
          const isWrongCard = status === 'wrong' && isSelected;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className={`group rounded-2xl border-2 border-b-4 p-4 sm:p-5 text-left transition-all cursor-pointer flex items-center gap-3.5 active:translate-y-0.5 active:border-b-2 ${
                isCorrectCard
                  ? 'border-[#22C55E] bg-[#DCFCE7] text-[#14532D]'
                  : isWrongCard
                    ? 'border-[#EF4444] bg-[#FEE2E2] text-[#7F1D1D]'
                    : isSelected
                      ? 'border-[#06B8BE] bg-[#E1EFF6] text-[#182834]'
                      : 'border-[#DCE8F0] bg-white hover:bg-[#F4F9FC] text-[#182834]'
              }`}
            >
              <span
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border text-[15px] font-extrabold shrink-0 ${
                  isSelected
                    ? 'border-[#06B8BE] bg-[#06B8BE] text-white'
                    : 'border-[#DCE8F0] bg-[#F4F9FC] text-[#546775]'
                }`}
              >
                {opt.emoji ?? idx + 1}
              </span>
              <div className="min-w-0">
                {opt.code && (
                  <code className="block font-mono text-[16px] sm:text-[17px] font-bold text-[#182834]">
                    {opt.code}
                  </code>
                )}
                <span className="block text-[14px] font-semibold text-[#394B59] mt-0.5">
                  {opt.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </DuolingoFrame>
  );
}

export interface CodeLinePart {
  type: 'text' | 'blank';
  value: string; // text literal OR blankId
}

export interface CodeTileLine {
  indent?: number;
  parts: CodeLinePart[];
}

export interface CodeBankChip {
  id: string;
  label: string;
  value: string;
}

interface DuolingoTileCodeBuilderProps {
  mascotText: string;
  lines: CodeTileLine[];
  chips: CodeBankChip[];
  correctByBlank: Record<string, string[]>;
  correctHint: string;
  wrongHint: string;
  cardIndex: number;
  totalCards: number;
  stepTag?: string;
  onBack?: () => void;
  /** Optional async Python verification with assembled code */
  onVerifyWithPython?: (assembledCode: string) => Promise<{ ok: boolean; hint?: string }>;
  onSolvedNext: (assembledCode: string) => void;
}

export function DuolingoTileCodeBuilder({
  mascotText,
  lines,
  chips,
  correctByBlank,
  correctHint,
  wrongHint,
  cardIndex,
  totalCards,
  stepTag,
  onBack,
  onVerifyWithPython,
  onSolvedNext,
}: DuolingoTileCodeBuilderProps) {
  const blankIds = useMemo(() => {
    const ids: string[] = [];
    lines.forEach((line) => {
      line.parts.forEach((p) => {
        if (p.type === 'blank') ids.push(p.value);
      });
    });
    return ids;
  }, [lines]);

  // Maps blankId -> chipId
  const [placed, setPlaced] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(blankIds.map((id) => [id, null])),
  );
  const [status, setStatus] = useState<CheckFeedbackStatus>('idle');
  const [dynamicHint, setDynamicHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const usedChipIds = new Set(Object.values(placed).filter((v): v is string => Boolean(v)));
  const allFilled = blankIds.every((id) => Boolean(placed[id]));

  const buildCodeString = () =>
    lines
      .map((line) => {
        const prefix = ' '.repeat(line.indent ?? 0);
        const body = line.parts
          .map((p) => {
            if (p.type === 'text') return p.value;
            const chipId = placed[p.value];
            const chip = chips.find((c) => c.id === chipId);
            return chip ? chip.value : '';
          })
          .join('');
        return prefix + body;
      })
      .join('\n');

  const handleChipClick = (chipId: string) => {
    if (status === 'correct' || usedChipIds.has(chipId)) return;
    const firstEmpty = blankIds.find((id) => !placed[id]);
    if (!firstEmpty) return;
    setPlaced((prev) => ({ ...prev, [firstEmpty]: chipId }));
    if (status === 'wrong') {
      setStatus('idle');
      setDynamicHint(null);
    }
  };

  const handleBlankClick = (blankId: string) => {
    if (status === 'correct') return;
    if (!placed[blankId]) return;
    setPlaced((prev) => ({ ...prev, [blankId]: null }));
    if (status === 'wrong') {
      setStatus('idle');
      setDynamicHint(null);
    }
  };

  const handleReset = () => {
    if (status === 'correct') return;
    setPlaced(Object.fromEntries(blankIds.map((id) => [id, null])));
    setStatus('idle');
    setDynamicHint(null);
  };

  const handleAction = async () => {
    const code = buildCodeString();
    if (status === 'correct') {
      onSolvedNext(code);
      return;
    }
    if (!allFilled) return;

    const slotsOk = blankIds.every((blankId) => {
      const chipId = placed[blankId];
      const chip = chips.find((c) => c.id === chipId);
      const allowed = correctByBlank[blankId] ?? [];
      return chip ? allowed.includes(chip.value) : false;
    });

    if (!slotsOk) {
      setStatus('wrong');
      setDynamicHint(wrongHint);
      return;
    }

    if (onVerifyWithPython) {
      setBusy(true);
      try {
        const res = await onVerifyWithPython(code);
        if (!res.ok) {
          setStatus('wrong');
          setDynamicHint(res.hint ?? wrongHint);
          return;
        }
      } finally {
        setBusy(false);
      }
    }

    setStatus('correct');
    setDynamicHint(correctHint);
    playLevelUpSound();
  };

  return (
    <DuolingoFrame
      cardIndex={cardIndex}
      totalCards={totalCards}
      stepTag={stepTag}
      mascotText={mascotText}
      onBack={onBack}
      feedbackStatus={status}
      feedbackTitle={status === 'correct' ? 'Код работает!' : 'Попробуй переставить плитки'}
      feedbackHint={dynamicHint ?? (status === 'correct' ? correctHint : wrongHint)}
      actionLabel={status === 'correct' ? 'Далее' : 'Проверить код'}
      actionDisabled={!allFilled}
      actionBusy={busy}
      onAction={handleAction}
      secondaryAction={
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE8F0] bg-white px-3 py-2 text-[13px] font-bold text-[#546775] hover:text-[#182834] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Очистить
        </button>
      }
    >
      <div className="space-y-5 py-1">
        {/* Clean Python Code Canvas with Interactive Blanks */}
        <div className="rounded-2xl bg-[#182834] p-4 sm:p-5 font-mono text-[15px] sm:text-[17px] leading-[2.2] text-[#E5F2F6] overflow-x-auto shadow-inner">
          {lines.map((line, lIdx) => (
            <div
              key={lIdx}
              style={{ paddingLeft: `${(line.indent ?? 0) * 8}px` }}
              className="flex flex-wrap items-center gap-1.5 min-h-[38px]"
            >
              {line.parts.map((part, pIdx) => {
                if (part.type === 'text') {
                  return (
                    <span key={pIdx} className="whitespace-pre text-[#E5F2F6]">
                      {part.value}
                    </span>
                  );
                }
                const chipId = placed[part.value];
                const chip = chips.find((c) => c.id === chipId);
                return (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => handleBlankClick(part.value)}
                    className={`inline-flex items-center justify-center min-w-[82px] h-9 px-3 rounded-xl font-mono text-[15px] font-bold transition-all cursor-pointer ${
                      chip
                        ? status === 'correct'
                          ? 'bg-[#22C55E] text-white border-b-2 border-[#15803D]'
                          : 'bg-[#F4C914] text-[#182834] border-b-2 border-[#C79F00] hover:brightness-95'
                        : 'border-2 border-dashed border-[#06B8BE]/75 bg-[#223848] text-[#8FA5B5]'
                    }`}
                    title={chip ? 'Нажми, чтобы убрать' : 'Выбери плитку ниже'}
                  >
                    {chip ? chip.label : '___'}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Tactile Word Bank Chips */}
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#546775]">
            <Sparkles className="h-3.5 w-3.5 text-[#06B8BE]" aria-hidden="true" />
            Нажимай на плитки снизу, чтобы заполнить пропуски:
          </p>
          <div className="flex flex-wrap gap-2.5">
            {chips.map((chip) => {
              const used = usedChipIds.has(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  disabled={used || status === 'correct'}
                  onClick={() => handleChipClick(chip.id)}
                  className={`rounded-2xl border-2 border-b-4 px-4 py-2.5 font-mono text-[15px] font-bold transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                    used
                      ? 'border-[#E6EFF5] bg-[#F1F6F9] text-transparent select-none cursor-default border-b-2'
                      : 'border-[#C6DAE6] bg-white text-[#182834] hover:border-[#06B8BE] hover:bg-[#F4FBFD]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </DuolingoFrame>
  );
}
