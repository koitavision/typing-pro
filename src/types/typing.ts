export type KeyboardLayoutId = 'azerty' | 'qwerty';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type HandSide = 'left' | 'right' | 'both';

export interface KeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  altGrLabel?: string;
  finger: FingerId;
  hand: HandSide;
  width?: number; // multiplier in units (default 1)
  isHomeBump?: boolean;
  isModifier?: boolean;
  keyCode?: string;
}

export interface KeyComboGuide {
  primaryKeyId: string;
  primaryFinger: FingerId;
  modifierKeyIds: string[];
  modifierFingers: FingerId[];
  deadKeyId?: string;
  hintText: string;
}

export type ExerciseCategory =
  | 'fondamentaux'
  | 'alphabet'
  | 'accents-ponctuation'
  | 'modeles-pro'
  | 'code'
  | 'vitesse'
  | 'adaptatif';

export type TypingMode = 'tolerant' | 'strict';

export type ThemeMode = 'dark' | 'light';

export type ThemePreset = 'nocturne' | 'indigo' | 'emerald' | 'innov' | 'paper';

export type SoundPack = 'mechanical' | 'thock' | 'pop' | 'off';

export interface ExerciseTemplate {
  id: string;
  level: number;
  order: number;
  category: ExerciseCategory;
  title: string;
  subtitle: string;
  description: string;
  focusKeys?: string[];
  targetWpm: number;
  minAccuracy: number;
  estimatedMinutes: number;
  /** Layout-specific or universal prompt text */
  text: string | { azerty: string; qwerty: string };
  /** Optional tips shown before or during the lesson */
  tips: string[];
  /** Timed challenge duration in seconds (optional, for chrono tests) */
  durationSeconds?: number;
}

export interface KeyStat {
  attempts: number;
  errors: number;
  totalTimeMs: number;
}

export interface SpeedPoint {
  second: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
}

export interface ExerciseResult {
  exerciseId: string;
  timestamp: number;
  layout: KeyboardLayoutId;
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  durationSec: number;
  totalChars: number;
  correctChars: number;
  errorCount: number;
  maxCombo?: number;
  consistency?: number;
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  keyStats: Record<string, KeyStat>;
  speedTimeline: SpeedPoint[];
}

export interface UserProgress {
  completedExercises: Record<
    string,
    {
      bestWpm: number;
      bestAccuracy: number;
      stars: 0 | 1 | 2 | 3;
      attempts: number;
      lastPracticedAt: number;
    }
  >;
  keyMastery: Record<string, KeyStat>;
  history: ExerciseResult[];
  totalPracticeSeconds: number;
  todayPracticeSeconds?: number;
  streakDays: number;
  bestStreakDays?: number;
  dailyChallengeDates?: string[];
  lastActiveDate: string | null;
}

export interface AppSettings {
  layout: KeyboardLayoutId;
  typingMode: TypingMode;
  theme: ThemeMode;
  themePreset: ThemePreset;
  soundEnabled: boolean;
  soundPack?: SoundPack;
  pacemakerEnabled?: boolean;
  showKeyboard: boolean;
  showFingerColors: boolean;
  showHandsGuide: boolean;
  focusModeWhileTyping: boolean;
  dailyGoalMinutes: number;
  practiceReminderMinutes: number;
}
