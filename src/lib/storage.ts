import { PYTHON_TOPICS } from './curriculum';
import {
  generateDefaultSprite,
  generatePresetBackground,
  getStyleMeta,
} from './designGenerator';
import type { GameAssetKey, GameAssetSlot, LabState, PythonTopicId, Role, VisualStyleId } from '../types/lab';

const STORAGE_KEY = 'new_year_lab_game_v3';

function buildInitialCode(): Record<PythonTopicId, string> {
  const out = {} as Record<PythonTopicId, string>;
  for (const t of PYTHON_TOPICS) {
    out[t.id] = t.starterCode;
  }
  return out;
}

function buildInitialPhase(): Record<PythonTopicId, 'example' | 'practice'> {
  return {
    vars: 'example',
    collision: 'example',
    winlose: 'example',
    'bonus-combo': 'example',
    'bonus-random': 'example',
  };
}

export function buildLibraryAssets(
  styleId: VisualStyleId,
  variant: 'A' | 'B' = 'A',
): Record<GameAssetKey, GameAssetSlot> {
  return {
    background: {
      key: 'background',
      dataUrl: null,
      source: 'library',
      fileName: `studio_bg_${styleId}.png`,
    },
    hero: {
      key: 'hero',
      dataUrl: null,
      source: 'library',
      fileName: 'studio_hero.png',
    },
    gift: {
      key: 'gift',
      dataUrl: null,
      source: 'library',
      fileName: 'studio_gift.png',
    },
    obstacle: {
      key: 'obstacle',
      dataUrl: null,
      source: 'library',
      fileName: 'studio_obstacle.png',
    },
  };
}

export function resolveAssetUrl(
  slot: GameAssetSlot,
  styleId: VisualStyleId,
  variant: 'A' | 'B' = 'A',
): string {
  if (slot.source === 'upload' && slot.dataUrl) {
    return slot.dataUrl;
  }
  if (slot.key === 'background') {
    return generatePresetBackground(styleId, variant);
  }
  return generateDefaultSprite(slot.key, styleId);
}

export function createDefaultState(): LabState {
  const ice = getStyleMeta('ice-tech');
  const pixel = getStyleMeta('pixel-party');
  return {
    profile: null,
    designerStep: 1,
    developerStep: 1,
    completedDesignerSteps: [],
    completedDeveloperSteps: [],
    unlockedHints: {},
    designer: {
      introConfirmed: false,
      selectedStyle: 'ice-tech',
      selectedVariant: 'A',
      assets: buildLibraryAssets('ice-tech', 'A'),
      hudStyle: {
        hudTextColor: ice.defaultHudText,
        hudAccentColor: ice.defaultHudAccent,
        hudBgScrim: ice.defaultHudScrim,
      },
      packDownloaded: false,
      figmaConfirmed: false,
      pairTestPlayed: false,
    },
    developer: {
      introConfirmed: false,
      topicPhase: buildInitialPhase(),
      exploredTopics: [],
      topicCode: buildInitialCode(),
      completedTopics: [],
      attemptedTopics: [],
      activeBonusId: 'bonus-combo',
      lastRunOutput: '',
      lastRunError: null,
      lastRunErrorHint: null,
      lastRunAt: null,
      rules: {
        title: 'Ловец подарков',
        lives: 3,
        speed: 7,
        targetScore: 50,
        giftPoints: 10,
        obstaclePenalty: 1,
        winMessage: 'Ура! Все новогодние подарки спасены!',
        loseMessage: 'Ой! Льдинки оказались быстрее — попробуй снова!',
        bonusMessages: [
          'Ура! Все подарки спасены!',
          'С Новым годом, чемпион!',
          'Отличная реакция!',
        ],
        comboEnabled: false,
      },
      designPresetId: 'pixel-party',
      assets: buildLibraryAssets('pixel-party', 'A'),
      hudStyle: {
        hudTextColor: pixel.defaultHudText,
        hudAccentColor: pixel.defaultHudAccent,
        hudBgScrim: pixel.defaultHudScrim,
      },
      hasSeenErrorOrChecked: false,
      calibratedVars: {
        title: false,
        lives: false,
        speed: false,
        target: false,
      },
      testRuns: [],
    },
    reflection: {
      selectedTags: [],
      note: '',
    },
  };
}

export function loadLabState(): LabState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<LabState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      designer: {
        ...defaults.designer,
        ...(parsed.designer ?? {}),
        assets: { ...defaults.designer.assets, ...(parsed.designer?.assets ?? {}) },
        hudStyle: { ...defaults.designer.hudStyle, ...(parsed.designer?.hudStyle ?? {}) },
      },
      developer: {
        ...defaults.developer,
        ...(parsed.developer ?? {}),
        topicPhase: { ...defaults.developer.topicPhase, ...(parsed.developer?.topicPhase ?? {}) },
        topicCode: { ...defaults.developer.topicCode, ...(parsed.developer?.topicCode ?? {}) },
        rules: { ...defaults.developer.rules, ...(parsed.developer?.rules ?? {}) },
        assets: { ...defaults.developer.assets, ...(parsed.developer?.assets ?? {}) },
        hudStyle: { ...defaults.developer.hudStyle, ...(parsed.developer?.hudStyle ?? {}) },
        calibratedVars: {
          ...defaults.developer.calibratedVars,
          ...(parsed.developer?.calibratedVars ?? {}),
        },
      },
      reflection: {
        ...defaults.reflection,
        ...(parsed.reflection ?? {}),
      },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveLabState(state: LabState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLabState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getRoleLabel(role: Role): string {
  return role === 'designer' ? 'Дизайнер игры' : 'Python-разработчик';
}
