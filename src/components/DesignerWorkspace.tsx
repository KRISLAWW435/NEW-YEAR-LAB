import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  Upload,
} from 'lucide-react';
import { GAME_LAYER_GUIDE, PHOTOROOM_URL, REFLECTION_TAGS } from '../lib/curriculum';
import {
  PRESET_STYLES,
  encodeHudStyleToken,
  getStyleMeta,
  measureTopHudContrast,
} from '../lib/designGenerator';
import {
  buildPlayableGameHtml,
  downloadDesignerPackZip,
  downloadTextFile,
} from '../lib/exportUtils';
import { resolveAssetUrl } from '../lib/storage';
import type {
  DesignerState,
  DesignerStepId,
  GameAssetKey,
  GameRulesConfig,
  LabProfile,
  ReflectionState,
  VisualStyleId,
} from '../types/lab';
import { GameCanvas, playLevelUpSound } from './GameCanvas';
import { LayerSandwichArt } from './duolingo/DuolingoArt';
import { DuolingoFrame, DuolingoOptionQuiz } from './duolingo/DuolingoLessonParts';

interface DesignerWorkspaceProps {
  step: DesignerStepId;
  profile: LabProfile;
  designer: DesignerState;
  sharedRules: GameRulesConfig;
  reflection: ReflectionState;
  onGoStep: (step: DesignerStepId) => void;
  onCompleteStepAndNext: (step: DesignerStepId) => void;
  onUpdateDesigner: (patch: Partial<DesignerState>) => void;
  onUpdateAsset: (key: GameAssetKey, patch: Partial<DesignerState['assets'][GameAssetKey]>) => void;
  onUpdateHud: (patch: Partial<DesignerState['hudStyle']>) => void;
  onUpdateReflection: (patch: Partial<ReflectionState>) => void;
}

const HUD_TEXT_SWATCHES = [
  { label: 'Белый', hex: '#FFFFFF' },
  { label: 'Тёмный', hex: '#182834' },
];

const HUD_ACCENT_SWATCHES = [
  { label: 'Золото', hex: '#F4C914' },
  { label: 'Бирюза', hex: '#06B8BE' },
];

const DEMO_RULES: GameRulesConfig = {
  title: 'Ловец подарков',
  lives: 3,
  speed: 6,
  targetScore: 50,
  giftPoints: 10,
  obstaclePenalty: 1,
  winMessage: 'Ура! Все подарки пойманы!',
  loseMessage: 'Льдинки победили — попробуй ещё раз!',
  bonusMessages: ['Ура! Все подарки пойманы!'],
  comboEnabled: false,
};

export function DesignerWorkspace({
  step,
  profile,
  designer,
  sharedRules,
  reflection,
  onGoStep,
  onCompleteStepAndNext,
  onUpdateDesigner,
  onUpdateAsset,
  onUpdateHud,
  onUpdateReflection,
}: DesignerWorkspaceProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [contrast, setContrast] = useState<{ ratio: number; level: 'good' | 'ok' | 'low' } | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  const styleMeta = getStyleMeta(designer.selectedStyle);
  const styleToken = encodeHudStyleToken(designer.hudStyle);

  const assetUrls: Record<GameAssetKey, string> = {
    background: resolveAssetUrl(designer.assets.background, designer.selectedStyle, designer.selectedVariant),
    hero: resolveAssetUrl(designer.assets.hero, designer.selectedStyle, designer.selectedVariant),
    gift: resolveAssetUrl(designer.assets.gift, designer.selectedStyle, designer.selectedVariant),
    obstacle: resolveAssetUrl(designer.assets.obstacle, designer.selectedStyle, designer.selectedVariant),
  };

  useEffect(() => {
    setCardIndex(0);
    setUploadErr(null);
  }, [step]);

  useEffect(() => {
    let active = true;
    measureTopHudContrast(
      assetUrls.background,
      designer.hudStyle.hudTextColor,
      designer.hudStyle.hudBgScrim,
    ).then((res) => {
      if (active) setContrast(res);
    });
    return () => {
      active = false;
    };
  }, [assetUrls.background, designer.hudStyle.hudTextColor, designer.hudStyle.hudBgScrim]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleUpload = (key: GameAssetKey, file: File | undefined) => {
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

  const handleSelectStyle = (id: VisualStyleId) => {
    const meta = getStyleMeta(id);
    onUpdateDesigner({ selectedStyle: id });
    onUpdateHud({
      hudTextColor: meta.defaultHudText,
      hudAccentColor: meta.defaultHudAccent,
      hudBgScrim: meta.defaultHudScrim,
    });
  };

  const handleDownloadPackZip = async () => {
    setZipBusy(true);
    try {
      await downloadDesignerPackZip({
        assetUrls,
        hudStyle: designer.hudStyle,
      });
      onUpdateDesigner({ packDownloaded: true });
    } finally {
      setZipBusy(false);
    }
  };

  const toggleTag = (tag: string) => {
    const exists = reflection.selectedTags.includes(tag);
    onUpdateReflection({
      selectedTags: exists
        ? reflection.selectedTags.filter((t) => t !== tag)
        : [...reflection.selectedTags, tag],
    });
  };

  // =========================================================================
  // STEP 1: Слои игры (2 мини-карточки)
  // =========================================================================
  if (step === 1) {
    if (cardIndex === 0) {
      return (
        <DuolingoFrame
          cardIndex={0}
          totalCards={2}
          stepTag="Старт · Слои"
          mascotText="Игру собирают из 4 картинок, как бутерброд! Сделаем их по очереди."
          actionLabel="Проверить себя"
          onAction={() => setCardIndex(1)}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center py-2">
            <div className="lg:col-span-7 space-y-3">
              <LayerSandwichArt />
              <p className="text-center text-[14px] font-bold text-[#546775]">
                Фон лежит сзади, а герой, подарок и льдинка двигаются поверх!
              </p>
            </div>
            <div className="lg:col-span-5 flex justify-center">
              <GameCanvas
                mode="demo"
                assetUrls={assetUrls}
                rules={DEMO_RULES}
                hudStyle={designer.hudStyle}
                compact
              />
            </div>
          </div>
        </DuolingoFrame>
      );
    }

    return (
      <DuolingoOptionQuiz
        cardIndex={1}
        totalCards={2}
        stepTag="Мини-тест"
        question="Каким картинкам обязательно убрать белый фон в Photoroom?"
        options={[
          { id: 'sprites', emoji: '⛄', label: 'Герою, Подарку и Льдинке (PNG)' },
          { id: 'bg', emoji: '🌌', label: 'Только Фону игры' },
          { id: 'none', emoji: '⬜', label: 'Никаким — пусть будут в белых квадратах' },
          { id: 'all', emoji: '✨', label: 'Всем 4 картинкам, включая фон' },
        ]}
        correctId="sprites"
        correctHint="Верно! Фон сплошной, а герой и предметы — прозрачные PNG!"
        wrongHint="Фон всегда сплошной на весь экран, а фон удаляют у Героя, Подарка и Льдинки."
        onBack={() => setCardIndex(0)}
        onSolvedNext={() => {
          onUpdateDesigner({ introConfirmed: true });
          onCompleteStepAndNext(1);
        }}
      />
    );
  }

  // =========================================================================
  // STEP 2: Фон арены
  // =========================================================================
  if (step === 2) {
    const bgSlot = designer.assets.background;
    const promptToUse = styleMeta.promptTemplate;

    return (
      <DuolingoFrame
        cardIndex={0}
        totalCards={1}
        stepTag="Шаг 2 · Фон"
        mascotText="Выбери тему, сгенерируй фон по промпту в ИИ и загрузи его (или оставь фон студии)."
        onBack={() => onGoStep(1)}
        actionLabel="Дальше · Герой"
        onAction={() => onCompleteStepAndNext(2)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-4">
            {/* 1. Theme */}
            <div className="grid grid-cols-3 gap-2">
              {PRESET_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStyle(st.id)}
                  className={`rounded-2xl border-2 border-b-4 p-3 text-center transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                    designer.selectedStyle === st.id
                      ? 'border-[#06B8BE] bg-[#E1EFF6] text-[#182834]'
                      : 'border-[#DCE8F0] bg-white text-[#546775]'
                  }`}
                >
                  <span className="block text-[13.5px] font-extrabold text-[#182834]">{st.title}</span>
                </button>
              ))}
            </div>

            {/* 2. Copy AI Prompt */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-extrabold text-[#182834]">① Скопируй задание для ИИ</p>
                <p className="text-[12.5px] font-medium text-[#546775]">
                  Вставь в Google Flow или Шедеврум
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText('bg-prompt', promptToUse)}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#101C24] bg-[#182834] px-4 py-2.5 text-[13.5px] font-bold text-white cursor-pointer active:translate-y-0.5 active:border-b-2"
              >
                {copiedId === 'bg-prompt' ? <Check className="h-4 w-4 text-[#06B8BE]" /> : <Copy className="h-4 w-4" />}
                {copiedId === 'bg-prompt' ? 'Скопировано!' : 'Копировать промпт'}
              </button>
            </div>

            {/* 3. Upload Background */}
            <div className="rounded-2xl border-2 border-dashed border-[#06B8BE] bg-[#F4FBFD] p-4 space-y-2.5">
              <p className="text-[15px] font-extrabold text-[#182834]">② Загрузи готовый фон</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#048085] bg-[#06B8BE] px-4 py-2.5 text-[13.5px] font-extrabold text-[#0E2429] cursor-pointer">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {bgSlot.source === 'upload' ? 'Заменить фон ✓' : 'Загрузить картинку'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleUpload('background', e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateAsset('background', {
                      dataUrl: null,
                      source: 'library',
                      fileName: `studio_bg_${designer.selectedStyle}.png`,
                    })
                  }
                  className="rounded-2xl border-2 border-b-4 border-[#C6DAE6] bg-white px-4 py-2.5 text-[13.5px] font-bold text-[#182834] cursor-pointer"
                >
                  Взять фон студии
                </button>
              </div>
              {uploadErr && <p className="text-[12.5px] font-semibold text-[#B91C1C]">{uploadErr}</p>}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <GameCanvas
              mode="demo"
              assetUrls={assetUrls}
              rules={DEMO_RULES}
              hudStyle={designer.hudStyle}
              compact
            />
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 3: Герой + Photoroom
  // =========================================================================
  if (step === 3) {
    const heroGuide = GAME_LAYER_GUIDE[1];
    const heroSlot = designer.assets.hero;

    return (
      <DuolingoFrame
        cardIndex={0}
        totalCards={1}
        stepTag="Шаг 3 · Герой"
        mascotText="Сделай героя в 3 клика: промпт → вырежи белый фон в Photoroom → загрузи PNG!"
        onBack={() => onGoStep(2)}
        actionLabel="Дальше · Подарок и Льдинка"
        onAction={() => onCompleteStepAndNext(3)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3">
            {/* Step 1 */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-extrabold text-[#182834]">① Создай героя в ИИ</p>
                <p className="text-[12.5px] font-medium text-[#546775]">Сгенерируй на белом фоне</p>
              </div>
              <button
                type="button"
                onClick={() => copyText('hero-prompt', heroGuide.aiPrompt)}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#101C24] bg-[#182834] px-4 py-2 text-[13.5px] font-bold text-white cursor-pointer"
              >
                {copiedId === 'hero-prompt' ? <Check className="h-4 w-4 text-[#06B8BE]" /> : <Copy className="h-4 w-4" />}
                {copiedId === 'hero-prompt' ? 'Скопировано!' : 'Копировать промпт'}
              </button>
            </div>

            {/* Step 2: Photoroom */}
            <div className="rounded-2xl border-2 border-[#F4C914] bg-[#FDF5CC]/60 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-extrabold text-[#182834]">② Удали белый фон</p>
                <p className="text-[12.5px] font-medium text-[#7C5300]">Скачай прозрачный PNG</p>
              </div>
              <a
                href={PHOTOROOM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#C79F00] bg-[#F4C914] px-4 py-2 text-[13.5px] font-extrabold text-[#182834]"
              >
                Открыть Photoroom
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Step 3: Upload */}
            <div className="rounded-2xl border-2 border-dashed border-[#06B8BE] bg-[#F4FBFD] p-4 space-y-2.5">
              <p className="text-[15px] font-extrabold text-[#182834]">③ Загрузи прозрачный PNG</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#048085] bg-[#06B8BE] px-4 py-2 text-[13.5px] font-extrabold text-[#0E2429] cursor-pointer">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {heroSlot.source === 'upload' ? 'Герой загружен ✓' : 'Загрузить PNG'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleUpload('hero', e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateAsset('hero', {
                      dataUrl: null,
                      source: 'library',
                      fileName: 'studio_hero.png',
                    })
                  }
                  className="rounded-2xl border-2 border-b-4 border-[#C6DAE6] bg-white px-4 py-2 text-[13.5px] font-bold text-[#182834] cursor-pointer"
                >
                  Взять героя студии
                </button>
              </div>
              {uploadErr && <p className="text-[12.5px] font-semibold text-[#B91C1C]">{uploadErr}</p>}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <GameCanvas
              mode="hero-test"
              assetUrls={assetUrls}
              rules={DEMO_RULES}
              hudStyle={designer.hudStyle}
              compact
            />
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 4: Подарок и Льдинка
  // =========================================================================
  if (step === 4) {
    const giftGuide = GAME_LAYER_GUIDE[2];
    const iceGuide = GAME_LAYER_GUIDE[3];

    return (
      <DuolingoFrame
        cardIndex={0}
        totalCards={1}
        stepTag="Шаг 4 · Предметы"
        mascotText="Сделай Подарок (+10) и Льдинку (−1), вырежи фон в Photoroom и загрузи оба PNG!"
        onBack={() => onGoStep(3)}
        actionLabel="Дальше · Цвета и Figma"
        onAction={() => onCompleteStepAndNext(4)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3">
            {/* 1. Two prompts */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-4 space-y-2.5">
              <p className="text-[15px] font-extrabold text-[#182834]">① Скопируй промпты для ИИ</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText('gift-prompt', giftGuide.aiPrompt)}
                  className="flex items-center justify-between gap-2 rounded-2xl border-2 border-b-4 border-[#101C24] bg-[#182834] px-4 py-2.5 text-[13.5px] font-bold text-white cursor-pointer"
                >
                  <span>🎁 Подарок</span>
                  {copiedId === 'gift-prompt' ? <Check className="h-4 w-4 text-[#06B8BE]" /> : <Copy className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => copyText('ice-prompt', iceGuide.aiPrompt)}
                  className="flex items-center justify-between gap-2 rounded-2xl border-2 border-b-4 border-[#101C24] bg-[#182834] px-4 py-2.5 text-[13.5px] font-bold text-white cursor-pointer"
                >
                  <span>❄️ Льдинка</span>
                  {copiedId === 'ice-prompt' ? <Check className="h-4 w-4 text-[#06B8BE]" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* 2. Photoroom */}
            <div className="rounded-2xl border-2 border-[#F4C914] bg-[#FDF5CC]/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14.5px] font-extrabold text-[#182834]">② Удали белый фон у обоих</p>
              <a
                href={PHOTOROOM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#C79F00] bg-[#F4C914] px-4 py-2 text-[13.5px] font-extrabold text-[#182834]"
              >
                Открыть Photoroom
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* 3. Upload both */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`rounded-2xl border-2 p-3.5 flex items-center gap-3 cursor-pointer ${
                  designer.assets.gift.source === 'upload'
                    ? 'border-[#22C55E] bg-[#DCFCE7]/50'
                    : 'border-dashed border-[#06B8BE] bg-[#F4FBFD]'
                }`}
              >
                <span className="text-[26px]" aria-hidden="true">🎁</span>
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold text-[#182834]">③ PNG Подарка</p>
                  <p className="text-[12.5px] font-bold text-[#048085]">
                    {designer.assets.gift.source === 'upload' ? 'Загружен ✓' : 'Выбрать файл'}
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleUpload('gift', e.target.files?.[0])}
                  className="sr-only"
                />
              </label>

              <label
                className={`rounded-2xl border-2 p-3.5 flex items-center gap-3 cursor-pointer ${
                  designer.assets.obstacle.source === 'upload'
                    ? 'border-[#22C55E] bg-[#DCFCE7]/50'
                    : 'border-dashed border-[#C6DAE6] bg-[#F8FBFD]'
                }`}
              >
                <span className="text-[26px]" aria-hidden="true">❄️</span>
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold text-[#182834]">③ PNG Льдинки</p>
                  <p className="text-[12.5px] font-bold text-[#048085]">
                    {designer.assets.obstacle.source === 'upload' ? 'Загружена ✓' : 'Выбрать файл'}
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleUpload('obstacle', e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
            </div>
            {uploadErr && <p className="text-[12.5px] font-semibold text-[#B91C1C]">{uploadErr}</p>}
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <GameCanvas
              mode="items-test"
              assetUrls={assetUrls}
              rules={DEMO_RULES}
              hudStyle={designer.hudStyle}
              compact
            />
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 5: Цвета счёта и передача в Figma
  // =========================================================================
  if (step === 5) {
    const contrastOk = contrast && contrast.level === 'good';

    return (
      <DuolingoFrame
        cardIndex={0}
        totalCards={1}
        stepTag="Шаг 5 · Обмен"
        mascotText="Проверь, виден ли счёт сверху, скачай 4 PNG для Figma и отметь передачу!"
        onBack={() => onGoStep(4)}
        actionLabel="Дальше · Финал!"
        actionDisabled={!designer.figmaConfirmed}
        onAction={() => onCompleteStepAndNext(5)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-4">
            {/* Colors */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14.5px] font-extrabold text-[#182834]">① Цвета текста и счёта</p>
                {contrast && (
                  <span
                    className={`text-[12.5px] font-bold ${
                      contrastOk ? 'text-[#15803D]' : 'text-[#9A6700]'
                    }`}
                  >
                    {contrastOk ? `Читается отлично (${contrast.ratio}:1)` : 'Включи подложку!'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {HUD_TEXT_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => onUpdateHud({ hudTextColor: sw.hex })}
                    className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-[13px] font-bold cursor-pointer ${
                      designer.hudStyle.hudTextColor.toUpperCase() === sw.hex
                        ? 'border-[#06B8BE] bg-[#E1EFF6]'
                        : 'border-[#DCE8F0] bg-white'
                    }`}
                  >
                    <span className="h-4 w-4 rounded border border-[#BDD0DC]" style={{ backgroundColor: sw.hex }} />
                    {sw.label}
                  </button>
                ))}
                {HUD_ACCENT_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => onUpdateHud({ hudAccentColor: sw.hex })}
                    className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-[13px] font-bold cursor-pointer ${
                      designer.hudStyle.hudAccentColor.toUpperCase() === sw.hex
                        ? 'border-[#06B8BE] bg-[#E1EFF6]'
                        : 'border-[#DCE8F0] bg-white'
                    }`}
                  >
                    <span className="h-4 w-4 rounded border border-[#BDD0DC]" style={{ backgroundColor: sw.hex }} />
                    Счёт: {sw.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onUpdateHud({ hudBgScrim: !designer.hudStyle.hudBgScrim })}
                  className={`rounded-xl border-2 px-3 py-1.5 text-[13px] font-bold cursor-pointer ${
                    designer.hudStyle.hudBgScrim
                      ? 'border-[#06B8BE] bg-[#E1EFF6] text-[#182834]'
                      : 'border-[#DCE8F0] bg-white text-[#546775]'
                  }`}
                >
                  {designer.hudStyle.hudBgScrim ? '✓ Подложка ВКЛ' : '+ Подложка'}
                </button>
              </div>
            </div>

            {/* Download ZIP + Style Token */}
            <div className="rounded-2xl border-2 border-[#DCE8F0] bg-[#F8FBFD] p-4 space-y-2.5">
              <p className="text-[14.5px] font-extrabold text-[#182834]">② Передай файлы программисту</p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={zipBusy}
                  onClick={handleDownloadPackZip}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#101C24] bg-[#182834] px-4 py-2.5 text-[13.5px] font-bold text-white cursor-pointer"
                >
                  <FileArchive className="h-4 w-4 text-[#F4C914]" aria-hidden="true" />
                  {zipBusy ? 'Собираю...' : 'Скачать 4 PNG (ZIP)'}
                </button>

                <button
                  type="button"
                  onClick={() => copyText('style-token', styleToken)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-4 border-[#048085] bg-[#06B8BE] px-4 py-2.5 text-[13.5px] font-extrabold text-[#0E2429] cursor-pointer"
                >
                  {copiedId === 'style-token' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedId === 'style-token' ? 'Скопировано!' : 'Копировать Код стиля'}
                </button>
              </div>
            </div>

            {/* Confirm */}
            <button
              type="button"
              onClick={() => {
                const next = !designer.figmaConfirmed;
                if (next) playLevelUpSound();
                onUpdateDesigner({ figmaConfirmed: next });
              }}
              className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left flex items-center gap-3 cursor-pointer transition-all active:translate-y-0.5 active:border-b-2 ${
                designer.figmaConfirmed
                  ? 'border-[#22C55E] bg-[#DCFCE7] text-[#14532D]'
                  : 'border-[#F4C914] bg-[#FFFDF2] text-[#182834]'
              }`}
            >
              <CheckCircle2
                className={`h-6 w-6 shrink-0 ${
                  designer.figmaConfirmed ? 'text-[#15803D]' : 'text-[#C79F00]'
                }`}
              />
              <span className="text-[14.5px] font-extrabold">
                ③ Картинки выложены в Figma и переданы партнёру
              </span>
            </button>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <GameCanvas
              mode="demo"
              assetUrls={assetUrls}
              rules={DEMO_RULES}
              hudStyle={designer.hudStyle}
              compact
            />
          </div>
        </div>
      </DuolingoFrame>
    );
  }

  // =========================================================================
  // STEP 6: Финал!
  // =========================================================================
  const playableHtml = buildPlayableGameHtml({
    rules: sharedRules,
    hudStyle: designer.hudStyle,
    assetUrls,
    authorName: profile.name,
  });

  return (
    <DuolingoFrame
      cardIndex={0}
      totalCards={1}
      stepTag="Финал! 🎄"
      mascotText={`С Новым годом, ${profile.name}! Сыграй на своём дизайне и скачай игру!`}
      mascotMood="cheer"
      onBack={() => onGoStep(5)}
      feedbackStatus="correct"
      feedbackTitle="Дизайн игры готов!"
      feedbackHint="Скачай свою игру или набор картинок на память."
      actionLabel="Скачать игру (HTML)"
      onAction={() => downloadTextFile(playableHtml, 'new-year-game.html', 'text/html;charset=utf-8')}
      secondaryAction={
        <button
          type="button"
          disabled={zipBusy}
          onClick={handleDownloadPackZip}
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#101C24] bg-[#182834] px-4 py-2.5 text-[14px] font-bold text-white cursor-pointer"
        >
          <FileArchive className="h-4 w-4 text-[#F4C914]" aria-hidden="true" />
          Набор PNG (ZIP)
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 flex justify-center">
          <GameCanvas
            mode="play"
            assetUrls={assetUrls}
            rules={DEMO_RULES}
            hudStyle={designer.hudStyle}
            compact
            onRoundFinish={() => {
              playLevelUpSound();
              onUpdateDesigner({ pairTestPlayed: true });
            }}
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <button
            type="button"
            onClick={() => downloadTextFile(playableHtml, 'new-year-game.html', 'text/html;charset=utf-8')}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#048085] bg-[#06B8BE] px-5 py-3 text-[15px] font-extrabold text-[#0E2429] cursor-pointer"
          >
            <Download className="h-4.5 w-4.5" aria-hidden="true" />
            Скачать готовую игру (HTML)
          </button>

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
