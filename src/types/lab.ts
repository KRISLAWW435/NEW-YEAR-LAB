export type Role = 'designer' | 'developer';

export type VisualStyleId = 'ice-tech' | 'pixel-party' | 'future-signal';

export type DesignerStepId = 1 | 2 | 3 | 4 | 5 | 6;
export type DeveloperStepId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type PythonTopicId =
  | 'vars'
  | 'collision'
  | 'winlose'
  | 'bonus-combo'
  | 'bonus-random';

export type GameAssetKey = 'background' | 'hero' | 'gift' | 'obstacle';

export interface HintSet {
  direction: string;
  specific: string;
  exampleCode?: string;
  exampleText: string;
  errorAnalysis: string;
}

export interface DiagnosticOption {
  id: 'goal' | 'start' | 'wrong-result' | 'error-message';
  label: string;
  response: string;
}

export interface GameAssetSlot {
  key: GameAssetKey;
  dataUrl: string | null;
  source: 'library' | 'upload';
  fileName: string;
}

export interface GameHudStyle {
  hudTextColor: string;
  hudAccentColor: string;
  hudBgScrim: boolean;
}

export interface GameRulesConfig {
  title: string;
  lives: number;
  speed: number;
  targetScore: number;
  giftPoints: number;
  obstaclePenalty: number;
  winMessage: string;
  loseMessage: string;
  bonusMessages: string[];
  comboEnabled: boolean;
}

export interface GameTestRun {
  id: string;
  label: string;
  speed: number;
  targetScore: number;
  finalScore: number;
  livesLeft: number;
  outcome: 'win' | 'lose';
  timestamp: string;
}

export interface DesignerState {
  introConfirmed: boolean;
  selectedStyle: VisualStyleId;
  selectedVariant: 'A' | 'B';
  assets: Record<GameAssetKey, GameAssetSlot>;
  hudStyle: GameHudStyle;
  packDownloaded: boolean;
  figmaConfirmed: boolean;
  pairTestPlayed: boolean;
}

export interface DeveloperState {
  introConfirmed: boolean;
  /** 'example' = Разбор примера (Step A), 'practice' = Сделай сам (Step B) */
  topicPhase: Record<PythonTopicId, 'example' | 'practice'>;
  /** Topics where student has clicked through the visual example */
  exploredTopics: PythonTopicId[];
  topicCode: Record<PythonTopicId, string>;
  completedTopics: PythonTopicId[];
  attemptedTopics: PythonTopicId[];
  activeBonusId: 'bonus-combo' | 'bonus-random';
  lastRunOutput: string;
  lastRunError: string | null;
  lastRunErrorHint: string | null;
  lastRunAt: string | null;
  rules: GameRulesConfig;
  designPresetId: VisualStyleId;
  assets: Record<GameAssetKey, GameAssetSlot>;
  hudStyle: GameHudStyle;
  hasSeenErrorOrChecked: boolean;
  calibratedVars: {
    title: boolean;
    lives: boolean;
    speed: boolean;
    target: boolean;
  };
  testRuns: GameTestRun[];
}

export interface ReflectionState {
  selectedTags: string[];
  note: string;
}

export interface LabProfile {
  name: string;
  role: Role;
  createdAt: string;
}

export interface LabState {
  profile: LabProfile | null;
  designerStep: DesignerStepId;
  developerStep: DeveloperStepId;
  completedDesignerSteps: DesignerStepId[];
  completedDeveloperSteps: DeveloperStepId[];
  unlockedHints: Record<string, number>;
  designer: DesignerState;
  developer: DeveloperState;
  reflection: ReflectionState;
}
