import { AppSettings, ExerciseResult, KeyStat, UserProgress } from '../types/typing';

const PROGRESS_KEY = 'dactylopro_progress_v1';
const SETTINGS_KEY = 'dactylopro_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  layout: 'azerty',
  typingMode: 'tolerant',
  theme: 'dark',
  themePreset: 'nocturne',
  soundEnabled: true,
  soundPack: 'mechanical',
  pacemakerEnabled: true,
  showKeyboard: true,
  showFingerColors: true,
  showHandsGuide: true,
  focusModeWhileTyping: false,
  dailyGoalMinutes: 10,
  practiceReminderMinutes: 0,
};

export const DEFAULT_PROGRESS: UserProgress = {
  completedExercises: {},
  keyMastery: {},
  history: [],
  totalPracticeSeconds: 0,
  todayPracticeSeconds: 0,
  streakDays: 0,
  bestStreakDays: 0,
  dailyChallengeDates: [],
  lastActiveDate: null,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const settings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    return {
      ...settings,
      dailyGoalMinutes: [5, 10, 15, 20, 30, 45, 60].includes(settings.dailyGoalMinutes)
        ? settings.dailyGoalMinutes
        : DEFAULT_SETTINGS.dailyGoalMinutes,
      practiceReminderMinutes: [0, 30, 60, 120].includes(settings.practiceReminderMinutes)
        ? settings.practiceReminderMinutes
        : DEFAULT_SETTINGS.practiceReminderMinutes,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedExercises: parsed.completedExercises ?? {},
      keyMastery: parsed.keyMastery ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      bestStreakDays: Math.max(Number(parsed.bestStreakDays) || 0, Number(parsed.streakDays) || 0),
      dailyChallengeDates: Array.isArray(parsed.dailyChallengeDates)
        ? parsed.dailyChallengeDates.filter(
            (date: unknown): date is string =>
              typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
          ).slice(-365)
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues
  }
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseImportedProgress(rawJson: string): UserProgress | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.completedExercises !== 'object' || !Array.isArray(parsed.history)) {
      return null;
    }
    return {
      ...DEFAULT_PROGRESS,
      completedExercises: parsed.completedExercises ?? {},
      keyMastery: typeof parsed.keyMastery === 'object' && parsed.keyMastery ? parsed.keyMastery : {},
      history: parsed.history.slice(0, 80),
      totalPracticeSeconds: Number(parsed.totalPracticeSeconds) || 0,
      streakDays: Number(parsed.streakDays) || 0,
      bestStreakDays: Number(parsed.bestStreakDays) || Number(parsed.streakDays) || 0,
      dailyChallengeDates: Array.isArray(parsed.dailyChallengeDates)
        ? parsed.dailyChallengeDates
            .filter(
              (date: unknown): date is string =>
                typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
            )
            .slice(-365)
        : [],
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    };
  } catch {
    return null;
  }
}

export function mergeExerciseResult(prev: UserProgress, result: ExerciseResult): UserProgress {
  const existing = prev.completedExercises[result.exerciseId];
  const updatedCompleted = {
    ...prev.completedExercises,
    [result.exerciseId]: {
      bestWpm: Math.max(existing?.bestWpm ?? 0, result.wpm),
      bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, result.accuracy),
      stars: Math.max(existing?.stars ?? 0, result.stars) as 0 | 1 | 2 | 3,
      attempts: (existing?.attempts ?? 0) + 1,
      lastPracticedAt: result.timestamp,
    },
  };

  const updatedKeyMastery: Record<string, KeyStat> = { ...prev.keyMastery };
  for (const [char, stat] of Object.entries(result.keyStats)) {
    const cur = updatedKeyMastery[char] ?? { attempts: 0, errors: 0, totalTimeMs: 0 };
    updatedKeyMastery[char] = {
      attempts: cur.attempts + stat.attempts,
      errors: cur.errors + stat.errors,
      totalTimeMs: cur.totalTimeMs + stat.totalTimeMs,
    };
  }

  const resultDate = new Date(result.timestamp);
  const today = getLocalDateKey(resultDate);
  const yesterdayDate = new Date(resultDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);
  let streakDays = prev.streakDays;
  let todayPracticeSeconds = prev.lastActiveDate === today ? (prev.todayPracticeSeconds ?? 0) : 0;
  todayPracticeSeconds += Math.round(result.durationSec);

  if (prev.lastActiveDate !== today) {
    if (prev.lastActiveDate === yesterday) {
      streakDays = prev.streakDays + 1;
    } else {
      streakDays = 1;
    }
  }

  const challengeDate = result.exerciseId.startsWith('daily-challenge-')
    ? result.exerciseId.slice('daily-challenge-'.length)
    : null;
  const dailyChallengeDates = [...new Set([
    ...(prev.dailyChallengeDates ?? []),
    ...(challengeDate && /^\d{4}-\d{2}-\d{2}$/.test(challengeDate) ? [challengeDate] : []),
  ])].slice(-365);

  return {
    completedExercises: updatedCompleted,
    keyMastery: updatedKeyMastery,
    history: [result, ...prev.history].slice(0, 80),
    totalPracticeSeconds: prev.totalPracticeSeconds + Math.round(result.durationSec),
    todayPracticeSeconds,
    streakDays,
    bestStreakDays: Math.max(prev.bestStreakDays ?? 0, streakDays),
    dailyChallengeDates,
    lastActiveDate: today,
  };
}
