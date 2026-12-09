import { describe, expect, it } from 'vitest';
import { DEFAULT_PROGRESS, mergeExerciseResult, parseImportedProgress } from './storage';
import {
  buildAdaptiveExercise,
  buildDailyChallengeExercise,
  calculateAccuracy,
  calculateCpm,
  calculateWpm,
  evaluateStars,
  getAchievementProgress,
  getWeakestKeys,
} from './typingMetrics';
import { CURRICULUM_EXERCISES } from '../data/curriculum';

describe('typingMetrics', () => {
  it('computes WPM, CPM, and accuracy accurately', () => {
    expect(calculateWpm(250, 60000)).toBe(50);
    expect(calculateCpm(250, 60000)).toBe(250);
    expect(calculateWpm(20, 500)).toBe(0);
    expect(calculateAccuracy(95, 100)).toBe(95);
    expect(calculateAccuracy(0, 0)).toBe(100);
  });

  it('evaluates star ratings according to accuracy and WPM thresholds', () => {
    expect(evaluateStars(60, 88, 30, 92)).toEqual({ stars: 0, passed: false });
    expect(evaluateStars(25, 95, 30, 92)).toEqual({ stars: 1, passed: true });
    expect(evaluateStars(32, 95, 30, 92)).toEqual({ stars: 2, passed: true });
    expect(evaluateStars(38, 98, 30, 92)).toEqual({ stars: 3, passed: true });
  });

  it('detects weak keys and builds an adaptive exercise targeting them', () => {
    const mastery = {
      a: { attempts: 40, errors: 0, totalTimeMs: 6000 },
      z: { attempts: 15, errors: 5, totalTimeMs: 7500 },
      x: { attempts: 12, errors: 4, totalTimeMs: 6000 },
    };

    const weakest = getWeakestKeys(mastery, 3);
    expect(weakest[0]).toBe('z');
    expect(weakest).toContain('x');

    const adaptive = buildAdaptiveExercise(mastery);
    expect(adaptive.category).toBe('adaptatif');
    expect(adaptive.focusKeys).toContain('z');
    expect(typeof adaptive.text).toBe('string');
    expect((adaptive.text as string).length).toBeGreaterThan(20);
  });

  it('creates a stable daily challenge and records completed challenge dates', () => {
    const date = new Date(2026, 11, 9, 12);
    const challenge = buildDailyChallengeExercise(CURRICULUM_EXERCISES, date);
    const repeatedChallenge = buildDailyChallengeExercise(CURRICULUM_EXERCISES, date);

    expect(challenge.id).toBe('daily-challenge-2026-12-09');
    expect(challenge.id).toBe(repeatedChallenge.id);
    expect(challenge.title).toContain('Défi du jour');

    const result = {
      exerciseId: challenge.id,
      timestamp: date.getTime(),
      layout: 'azerty' as const,
      wpm: 25,
      rawWpm: 27,
      cpm: 125,
      accuracy: 98,
      durationSec: 60,
      totalChars: 25,
      correctChars: 24,
      errorCount: 1,
      stars: 2 as const,
      passed: true,
      keyStats: {},
      speedTimeline: [],
    };
    const progress = mergeExerciseResult(DEFAULT_PROGRESS, result);

    expect(progress.dailyChallengeDates).toContain('2026-12-09');
    expect(getAchievementProgress(progress)[0].current).toBe(1);
  });

  it('validates imported progress JSON safely', () => {
    expect(parseImportedProgress('not json')).toBeNull();
    expect(parseImportedProgress(JSON.stringify({ foo: 'bar' }))).toBeNull();

    const valid = parseImportedProgress(
      JSON.stringify({
        completedExercises: {},
        keyMastery: {},
        history: [],
        totalPracticeSeconds: 120,
        streakDays: 3,
        lastActiveDate: '2026-12-08',
      })
    );
    expect(valid?.totalPracticeSeconds).toBe(120);
    expect(valid?.streakDays).toBe(3);
  });
});
