import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Activity,
  Eye,
  EyeOff,
  Gauge,
  Flame,
  Keyboard,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORY_LABELS, resolveExerciseText } from '../data/curriculum';
import { findKeyIdForChar, resolveKeyCombo } from '../data/keyboardLayouts';
import { soundEngine } from '../utils/soundEngine';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateCpm,
  calculateWpm,
  evaluateStars,
  formatDuration,
} from '../utils/typingMetrics';
import {
  AppSettings,
  ExerciseResult,
  ExerciseTemplate,
  KeyStat,
  SoundPack,
  SpeedPoint,
} from '../types/typing';
import { VirtualKeyboard } from './VirtualKeyboard';

type CharState = 'pending' | 'correct' | 'error' | 'corrected';

interface TypingStageProps {
  exercise: ExerciseTemplate;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onBack: () => void;
  onComplete: (result: ExerciseResult) => void;
}

const SOUND_PACK_LABELS: Record<SoundPack, string> = {
  mechanical: 'Mécanique',
  thock: 'PBT Thock',
  pop: 'Pop doux',
  off: 'Muet',
};

export const TypingStage: React.FC<TypingStageProps> = ({
  exercise,
  settings,
  onUpdateSettings,
  onBack,
  onComplete,
}) => {
  const promptText = useMemo(
    () => resolveExerciseText(exercise, settings.layout),
    [exercise, settings.layout]
  );

  const [cursor, setCursor] = useState(0);
  const [charStates, setCharStates] = useState<CharState[]>(() =>
    Array(promptText.length).fill('pending')
  );
  const [hadErrorAtIdx, setHadErrorAtIdx] = useState<Record<number, boolean>>({});
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [milestoneText, setMilestoneText] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paceHistory, setPaceHistory] = useState<{ second: number; wpm: number }[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [pressedKeyId, setPressedKeyId] = useState<string | null>(null);
  const [pressedNonce, setPressedNonce] = useState(0);
  const [pressedError, setPressedError] = useState(false);
  const [shakePrompt, setShakePrompt] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [caretPos, setCaretPos] = useState<{ x: number; y: number; h: number }>({
    x: 0,
    y: 4,
    h: 28,
  });
  const [ghostPos, setGhostPos] = useState<{ x: number; y: number; h: number }>({
    x: 0,
    y: 4,
    h: 28,
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const promptContainerRef = useRef<HTMLDivElement>(null);
  const promptTextRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const ghostCharRef = useRef<HTMLSpanElement | null>(null);
  const isComposingRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const keyStatsRef = useRef<Record<string, KeyStat>>({});
  const speedTimelineRef = useRef<SpeedPoint[]>([]);
  const pressTimeoutRef = useRef<number | null>(null);
  const milestoneTimeoutRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const metricsRef = useRef({
    correctChars: 0,
    totalKeystrokes: 0,
    errorCount: 0,
    maxCombo: 0,
  });

  const activeSoundPack: SoundPack = !settings.soundEnabled
    ? 'off'
    : settings.soundPack ?? 'mechanical';
  const pacemakerEnabled = settings.pacemakerEnabled !== false;

  const ghostCursor = useMemo(() => {
    if (!pacemakerEnabled || !isRunning || isFinished) return 0;
    const charsPerSecond = (exercise.targetWpm * 5) / 60;
    return Math.min(promptText.length - 1, Math.floor((elapsedMs / 1000) * charsPerSecond));
  }, [elapsedMs, exercise.targetWpm, isFinished, isRunning, pacemakerEnabled, promptText.length]);

  const correctCharsCount = useMemo(
    () => charStates.filter((s) => s === 'correct' || s === 'corrected').length,
    [charStates]
  );

  useEffect(() => {
    metricsRef.current = {
      correctChars: correctCharsCount,
      totalKeystrokes,
      errorCount,
      maxCombo,
    };
  }, [correctCharsCount, totalKeystrokes, errorCount, maxCombo]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => stopSpeech();
  }, [stopSpeech]);

  const toggleDictation = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      stopSpeech();
      inputRef.current?.focus();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(promptText);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.88;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
    inputRef.current?.focus();
  };

  const updateCaretGeometry = useCallback(() => {
    const activeEl = activeCharRef.current;
    if (activeEl) {
      setCaretPos({
        x: activeEl.offsetLeft,
        y: activeEl.offsetTop + 3,
        h: Math.max(22, activeEl.offsetHeight - 6),
      });

      const container = promptContainerRef.current;
      if (container) {
        const targetScrollTop = Math.max(
          0,
          activeEl.offsetTop - container.clientHeight / 2 + activeEl.offsetHeight / 2
        );
        container.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
      }
    }

    const ghostEl = ghostCharRef.current;
    if (ghostEl) {
      setGhostPos({
        x: ghostEl.offsetLeft,
        y: ghostEl.offsetTop + 3,
        h: Math.max(22, ghostEl.offsetHeight - 6),
      });
    }
  }, []);

  useLayoutEffect(() => {
    updateCaretGeometry();
  }, [cursor, ghostCursor, promptText, updateCaretGeometry]);

  useEffect(() => {
    window.addEventListener('resize', updateCaretGeometry);
    return () => window.removeEventListener('resize', updateCaretGeometry);
  }, [updateCaretGeometry]);

  const resetSession = useCallback(() => {
    stopSpeech();
    setCursor(0);
    setCharStates(Array(promptText.length).fill('pending'));
    setHadErrorAtIdx({});
    setTotalKeystrokes(0);
    setErrorCount(0);
    setCombo(0);
    setMaxCombo(0);
    setMilestoneText(null);
    setElapsedMs(0);
    setPaceHistory([]);
    setIsRunning(false);
    setIsFinished(false);
    setPressedKeyId(null);
    setPressedError(false);
    setShakePrompt(false);
    startTimeRef.current = null;
    lastKeyTimeRef.current = null;
    keyStatsRef.current = {};
    speedTimelineRef.current = [];
    finishedRef.current = false;
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  }, [promptText, stopSpeech]);

  useEffect(() => {
    resetSession();
  }, [resetSession, exercise.id, settings.layout]);

  const finalizeExercise = useCallback(
    (
      finalElapsedMs: number,
      finalCorrect: number,
      finalTotalKeystrokes: number,
      finalErrors: number,
      finalMaxCombo: number
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stopSpeech();
      setIsRunning(false);
      setIsFinished(true);

      const safeElapsedMs = Math.max(finalElapsedMs, 1000);
      const durationSec = Math.round((safeElapsedMs / 1000) * 10) / 10;
      const wpm = calculateWpm(finalCorrect, safeElapsedMs);
      const rawWpm = calculateWpm(finalTotalKeystrokes, safeElapsedMs);
      const cpm = calculateCpm(finalCorrect, safeElapsedMs);
      const accuracy = calculateAccuracy(
        Math.max(0, finalTotalKeystrokes - finalErrors),
        finalTotalKeystrokes
      );
      const consistency = calculateConsistency(speedTimelineRef.current);
      const { stars, passed } = evaluateStars(
        wpm,
        accuracy,
        exercise.targetWpm,
        exercise.minAccuracy
      );

      if (passed) {
        soundEngine.playSuccess(activeSoundPack);
      }

      const result: ExerciseResult = {
        exerciseId: exercise.id,
        timestamp: Date.now(),
        layout: settings.layout,
        wpm,
        rawWpm,
        cpm,
        accuracy,
        durationSec,
        totalChars: promptText.length,
        correctChars: finalCorrect,
        errorCount: finalErrors,
        maxCombo: finalMaxCombo,
        consistency,
        stars,
        passed,
        keyStats: { ...keyStatsRef.current },
        speedTimeline: [...speedTimelineRef.current],
      };

      onComplete(result);
    },
    [
      activeSoundPack,
      exercise,
      onComplete,
      promptText.length,
      settings.layout,
      stopSpeech,
    ]
  );

  useEffect(() => {
    if (!isRunning || isFinished) return;

    let lastRecordedSecond = 0;
    const timer = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const now = performance.now();
      const elapsed = now - startTimeRef.current;
      setElapsedMs(elapsed);

      const currentSecond = Math.floor(elapsed / 1000);
      if (currentSecond > lastRecordedSecond && currentSecond >= 1) {
        lastRecordedSecond = currentSecond;
        const { correctChars, totalKeystrokes: total, errorCount: errs } = metricsRef.current;
        speedTimelineRef.current.push({
          second: currentSecond,
          wpm: calculateWpm(correctChars, elapsed),
          rawWpm: calculateWpm(total, elapsed),
          accuracy: calculateAccuracy(Math.max(0, total - errs), total),
        });
        setPaceHistory((previous) => [
          ...previous,
          { second: currentSecond, wpm: calculateWpm(correctChars, elapsed) },
        ].slice(-24));
      }

      if (exercise.durationSeconds && elapsed >= exercise.durationSeconds * 1000) {
        const {
          correctChars,
          totalKeystrokes: total,
          errorCount: errs,
          maxCombo: bestCombo,
        } = metricsRef.current;
        finalizeExercise(
          exercise.durationSeconds * 1000,
          correctChars,
          total,
          errs,
          bestCombo
        );
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [exercise.durationSeconds, finalizeExercise, isFinished, isRunning]);

  const flashVirtualKey = useCallback((keyId: string | null, isErr: boolean) => {
    if (!keyId) return;
    setPressedKeyId(keyId);
    setPressedNonce((n) => n + 1);
    setPressedError(isErr);
    if (pressTimeoutRef.current) {
      window.clearTimeout(pressTimeoutRef.current);
    }
    pressTimeoutRef.current = window.setTimeout(() => {
      setPressedKeyId(null);
      setPressedError(false);
    }, 180);
  }, []);

  const triggerMilestone = useCallback((newCombo: number) => {
    const milestones: Record<number, string> = {
      5: 'Combo ×5 · le rythme est lancé !',
      10: 'Combo ×10 · belle précision !',
      25: 'Combo ×25 · frappe en feu !',
      50: 'Combo ×50 · incroyable maîtrise !',
      100: 'Combo ×100 · performance exceptionnelle !',
    };
    if (milestones[newCombo]) {
      setMilestoneText(milestones[newCombo]);
      if (milestoneTimeoutRef.current) {
        window.clearTimeout(milestoneTimeoutRef.current);
      }
      milestoneTimeoutRef.current = window.setTimeout(() => {
        setMilestoneText(null);
      }, 1700);
    }
  }, []);

  const processTypedChars = useCallback(
    (chars: string) => {
      if (finishedRef.current || !chars) return;

      const now = performance.now();
      if (!startTimeRef.current) {
        startTimeRef.current = now;
        lastKeyTimeRef.current = now;
        setIsRunning(true);
      }

      let localCursor = cursor;
      const nextStates = [...charStates];
      const nextHadError = { ...hadErrorAtIdx };
      let addedKeystrokes = 0;
      let addedErrors = 0;
      let localCombo = combo;
      let localMaxCombo = maxCombo;

      for (const typedChar of chars) {
        if (localCursor >= promptText.length) break;

        const expectedChar = promptText[localCursor];
        const deltaMs = lastKeyTimeRef.current
          ? Math.min(Math.max(now - lastKeyTimeRef.current, 30), 3000)
          : 250;
        lastKeyTimeRef.current = now;

        addedKeystrokes += 1;
        const statKey = expectedChar.toLowerCase();
        const existingStat = keyStatsRef.current[statKey] ?? {
          attempts: 0,
          errors: 0,
          totalTimeMs: 0,
        };

        const isMatch = typedChar === expectedChar;
        const keyId = findKeyIdForChar(typedChar, settings.layout);
        flashVirtualKey(keyId, !isMatch);

        if (isMatch) {
          keyStatsRef.current[statKey] = {
            attempts: existingStat.attempts + 1,
            errors: existingStat.errors,
            totalTimeMs: existingStat.totalTimeMs + deltaMs,
          };
          nextStates[localCursor] = nextHadError[localCursor] ? 'corrected' : 'correct';
          localCursor += 1;
          localCombo += 1;
          if (localCombo > localMaxCombo) {
            localMaxCombo = localCombo;
          }
          triggerMilestone(localCombo);
          soundEngine.playKeyClick(typedChar === ' ', activeSoundPack);
        } else {
          addedErrors += 1;
          localCombo = 0;
          keyStatsRef.current[statKey] = {
            attempts: existingStat.attempts + 1,
            errors: existingStat.errors + 1,
            totalTimeMs: existingStat.totalTimeMs + deltaMs,
          };
          nextHadError[localCursor] = true;
          soundEngine.playError(activeSoundPack);

          if (settings.typingMode === 'strict') {
            nextStates[localCursor] = 'error';
            setShakePrompt(true);
            window.setTimeout(() => setShakePrompt(false), 220);
          } else {
            nextStates[localCursor] = 'error';
            localCursor += 1;
          }
        }
      }

      const nextTotalKeystrokes = totalKeystrokes + addedKeystrokes;
      const nextErrorCount = errorCount + addedErrors;
      const nextCorrectCount = nextStates.filter(
        (s) => s === 'correct' || s === 'corrected'
      ).length;

      setCharStates(nextStates);
      setHadErrorAtIdx(nextHadError);
      setCursor(localCursor);
      setTotalKeystrokes(nextTotalKeystrokes);
      setErrorCount(nextErrorCount);
      setCombo(localCombo);
      setMaxCombo(localMaxCombo);

      if (localCursor >= promptText.length) {
        const finalElapsed = startTimeRef.current ? performance.now() - startTimeRef.current : 1000;
        finalizeExercise(
          finalElapsed,
          nextCorrectCount,
          nextTotalKeystrokes,
          nextErrorCount,
          localMaxCombo
        );
      }
    },
    [
      activeSoundPack,
      charStates,
      combo,
      cursor,
      errorCount,
      finalizeExercise,
      flashVirtualKey,
      hadErrorAtIdx,
      maxCombo,
      promptText,
      settings.layout,
      settings.typingMode,
      totalKeystrokes,
      triggerMilestone,
    ]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isComposingRef.current) return;
    const val = e.target.value;
    if (val) {
      e.target.value = '';
      processTypedChars(val);
    }
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const val = e.currentTarget.value || e.data;
    e.currentTarget.value = '';
    if (val) {
      processTypedChars(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      resetSession();
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (finishedRef.current || cursor <= 0) return;
      flashVirtualKey('backspace', false);
      if (settings.typingMode === 'tolerant') {
        const nextCursor = cursor - 1;
        setCharStates((prev) => {
          const copy = [...prev];
          copy[nextCursor] = 'pending';
          return copy;
        });
        setCursor(nextCursor);
      }
      return;
    }

    if (e.key === 'Enter' && promptText[cursor] === '\n') {
      e.preventDefault();
      processTypedChars('\n');
    }
  };

  const cycleSoundPack = () => {
    const order: SoundPack[] = ['mechanical', 'thock', 'pop', 'off'];
    const idx = order.indexOf(activeSoundPack);
    const next = order[(idx + 1) % order.length];
    onUpdateSettings({
      soundPack: next,
      soundEnabled: next !== 'off',
    });
  };

  const expectedChar = promptText[cursor] ?? '';
  const targetCombo = useMemo(
    () => (expectedChar ? resolveKeyCombo(expectedChar, settings.layout) : null),
    [expectedChar, settings.layout]
  );

  const liveWpm = calculateWpm(correctCharsCount, elapsedMs);
  const liveAccuracy = calculateAccuracy(
    Math.max(0, totalKeystrokes - errorCount),
    totalKeystrokes
  );
  const progressPct = Math.round((cursor / Math.max(1, promptText.length)) * 100);
  const paceScaleMax = Math.max(
    exercise.targetWpm * 1.35,
    ...paceHistory.map((point) => point.wpm),
    20
  );
  const lastPaceY = paceHistory.length
    ? 40 - (paceHistory[paceHistory.length - 1].wpm / paceScaleMax) * 34
    : 40;
  const pacePolyline = paceHistory
    .map((point, index) => {
      const x = paceHistory.length < 2 ? 120 : (index / (paceHistory.length - 1)) * 240;
      const y = 40 - (point.wpm / paceScaleMax) * 34;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const targetLineY = 40 - (exercise.targetWpm / paceScaleMax) * 34;
  const pacePercent = Math.min(100, Math.round((liveWpm / exercise.targetWpm) * 100));
  const paceMessage = !isRunning
    ? 'La courbe se dessine pendant votre exercice'
    : liveWpm >= exercise.targetWpm
      ? 'Objectif atteint · garde ce rythme !'
      : `Encore ${exercise.targetWpm - liveWpm} MPM pour atteindre l’objectif`;
  const displaySeconds = exercise.durationSeconds
    ? Math.max(0, exercise.durationSeconds - Math.floor(elapsedMs / 1000))
    : Math.floor(elapsedMs / 1000);

  const isZenDimmed = settings.focusModeWhileTyping && isRunning && !isFinished;
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <div className={`typing-stage view-enter ${isZenDimmed ? 'zen-active' : ''}`}>
      {/* Exercise Top Header */}
      <div className="stage-header">
        <div className="stage-title-group">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft size={16} />
            Parcours
          </button>
          <div>
            <div className="stage-badges">
              <span className="badge badge-accent">
                {CATEGORY_LABELS[exercise.category]}
              </span>
              <span className="badge badge-muted">
                Objectif : {exercise.targetWpm} MPM · {exercise.minAccuracy}% min
              </span>
            </div>
            <h1 className="stage-title">{exercise.title}</h1>
            <p className="stage-subtitle">{exercise.description}</p>
          </div>
        </div>

        <div className="stage-controls">
          <div className="segmented-control" role="group" aria-label="Disposition clavier">
            <button
              type="button"
              className={`seg-btn ${settings.layout === 'azerty' ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ layout: 'azerty' })}
            >
              AZERTY
            </button>
            <button
              type="button"
              className={`seg-btn ${settings.layout === 'qwerty' ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ layout: 'qwerty' })}
            >
              QWERTY
            </button>
          </div>

          <button
            type="button"
            className={`btn btn-outline btn-sm ${settings.typingMode === 'strict' ? 'btn-active-accent' : ''}`}
            onClick={() =>
              onUpdateSettings({
                typingMode: settings.typingMode === 'tolerant' ? 'strict' : 'tolerant',
              })
            }
            title="Mode Tolérant : continue en cas d'erreur. Mode Strict : bloque tant que la bonne touche n'est pas frappée."
          >
            <ShieldCheck size={15} />
            {settings.typingMode === 'strict' ? 'Mode Strict' : 'Mode Tolérant'}
          </button>

          <button
            type="button"
            className={`btn btn-outline btn-sm ${pacemakerEnabled ? 'btn-active-accent' : ''}`}
            onClick={() => onUpdateSettings({ pacemakerEnabled: !pacemakerEnabled })}
            title="Lièvre Pacemaker : curseur fantôme avançant à votre vitesse cible (MPM)"
          >
            <Gauge size={15} />
            Lièvre {exercise.targetWpm}
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={cycleSoundPack}
            title="Changer de profil sonore clavier (Mécanique, PBT Thock, Pop, Muet)"
          >
            {activeSoundPack === 'off' ? <VolumeX size={15} /> : <Volume2 size={15} />}
            {SOUND_PACK_LABELS[activeSoundPack]}
          </button>

          {speechAvailable && (
            <button
              type="button"
              className={`btn btn-icon ${isSpeaking ? 'btn-active-accent' : ''}`}
              onClick={toggleDictation}
              title={isSpeaking ? 'Arrêter la dictée vocale' : 'Écouter le texte (mode dictée)'}
              aria-label="Dictée vocale"
            >
              <Megaphone size={16} />
            </button>
          )}

          <button
            type="button"
            className={`btn btn-icon ${settings.showKeyboard ? 'btn-active-accent' : ''}`}
            onClick={() => onUpdateSettings({ showKeyboard: !settings.showKeyboard })}
            title="Afficher / masquer le clavier virtuel"
            aria-label="Basculer le clavier virtuel"
          >
            <Keyboard size={16} />
          </button>

          <button
            type="button"
            className={`btn btn-icon ${settings.focusModeWhileTyping ? 'btn-active-accent' : ''}`}
            onClick={() =>
              onUpdateSettings({ focusModeWhileTyping: !settings.focusModeWhileTyping })
            }
            title="Mode Concentration (atténue les contrôles pendant la frappe)"
            aria-label="Basculer le mode concentration"
          >
            {settings.focusModeWhileTyping ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={resetSession}
            title="Recommencer (Échap)"
          >
            <RotateCcw size={15} />
            Recommencer
          </button>
        </div>
      </div>

      {/* Live Telemetry Bar */}
      <div className="telemetry-grid">
        <div className="telemetry-card">
          <span className="telemetry-label">Vitesse (MPM)</span>
          <span className="telemetry-value accent-text">{liveWpm}</span>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">Précision</span>
          <span
            className={`telemetry-value ${
              liveAccuracy >= exercise.minAccuracy ? 'good-text' : 'warn-text'
            }`}
          >
            {liveAccuracy.toFixed(1)} %
          </span>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">
            {exercise.durationSeconds ? 'Temps restant' : 'Chrono'}
          </span>
          <span className="telemetry-value">{formatDuration(displaySeconds)}</span>
        </div>
        <div className="telemetry-card">
          <span className="telemetry-label">Progression</span>
          <span className="telemetry-value">
            {progressPct} %
            <span className="telemetry-sub">
              ({cursor}/{promptText.length})
            </span>
          </span>
        </div>
      </div>

      <section className={`pace-panel ${isRunning ? 'pace-active' : ''}`} aria-label="Cadence en direct">
        <div className="pace-copy">
          <span className={`pace-indicator ${isRunning ? (pacePercent >= 100 ? 'on-target' : 'building') : ''}`} />
          <div>
            <strong><Activity size={14} /> Cadence en direct</strong>
            <small>{paceMessage}</small>
            <div
              className="pace-meter"
              role="progressbar"
              aria-label="Progression vers l’objectif de vitesse"
              aria-valuenow={pacePercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${pacePercent}%` }} />
            </div>
          </div>
        </div>
        <div className="live-speed-chart-wrap">
          <svg
            className="live-speed-chart"
            viewBox="0 0 240 44"
            role="img"
            aria-label={`Courbe de vitesse en direct, objectif ${exercise.targetWpm} mots par minute`}
          >
            <line
              x1="0"
              y1={targetLineY}
              x2="240"
              y2={targetLineY}
              stroke="var(--accent-2)"
              strokeDasharray="4 4"
              strokeOpacity=".8"
            />
            {pacePolyline && (
              <>
                <polyline
                  points={pacePolyline}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pace-line-draw"
                />
                <circle
                  cx={paceHistory.length < 2 ? 120 : 240}
                  cy={lastPaceY}
                  r="3.5"
                  fill="var(--accent)"
                  className="pace-dot"
                />
              </>
            )}
          </svg>
        </div>
        <div className="pace-value">
          CIBLE <strong>{exercise.targetWpm}</strong>
          <small> MPM · {pacePercent}%</small>
        </div>
      </section>

      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Finger Hint + Live Combo Bar */}
      <div className="hint-strip">
        <div className="hint-left">
          <div className="hint-pill">
            <Sparkles size={14} />
            <span>
              {targetCombo
                ? targetCombo.hintText
                : 'Exercice terminé — consultez votre bilan'}
            </span>
          </div>
          {combo >= 5 && (
            <div
              key={Math.floor(combo / 10)}
              className={`combo-pill ${combo >= 25 ? 'combo-hot' : ''}`}
            >
              <Flame size={14} />
              <span>×{combo} sans faute</span>
              <span className="combo-meter" aria-hidden="true">
                <span style={{ width: `${(combo % 25 || (combo > 0 ? 100 : 0)) * 4}%` }} />
              </span>
            </div>
          )}
          {milestoneText && (
            <div className="milestone-toast">{milestoneText}</div>
          )}
        </div>
        {exercise.tips[0] && !isRunning && (
          <span className="hint-tip">Astuce : {exercise.tips[0]}</span>
        )}
      </div>

      {/* Interactive Typing Surface with Sliding Caret + Pacemaker Ghost */}
      <div
        ref={promptContainerRef}
        className={`prompt-card ${shakePrompt ? 'shake' : ''} ${!isFocused ? 'blurred' : ''}`}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          type="text"
          className="sr-only-input"
          aria-label="Zone de saisie dactylographique"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={handleInputChange}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        <div ref={promptTextRef} className="prompt-text" aria-live="off">
          {pacemakerEnabled && isRunning && !isFinished && (
            <span
              aria-hidden="true"
              className="ghost-caret"
              title={`Lièvre (${exercise.targetWpm} MPM)`}
              style={{
                transform: `translate3d(${ghostPos.x}px, ${ghostPos.y}px, 0)`,
                height: `${ghostPos.h}px`,
              }}
            />
          )}

          {!isFinished && cursor < promptText.length && (
            <span
              aria-hidden="true"
              className={`sliding-caret ${isRunning ? 'typing' : 'idle'}`}
              style={{
                transform: `translate3d(${caretPos.x}px, ${caretPos.y}px, 0)`,
                height: `${caretPos.h}px`,
              }}
            />
          )}

          {promptText.split('').map((ch, idx) => {
            const state = charStates[idx];
            const isCurrent = idx === cursor;
            const isGhost = pacemakerEnabled && isRunning && idx === ghostCursor;
            const displayChar = ch === ' ' && state === 'error' ? '␣' : ch;

            return (
              <span
                key={idx}
                ref={(el) => {
                  if (isCurrent) activeCharRef.current = el;
                  if (isGhost) ghostCharRef.current = el;
                }}
                className={[
                  'prompt-char',
                  `char-${state}`,
                  isCurrent ? 'char-current' : '',
                  ch === ' ' ? 'char-space' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {displayChar}
              </span>
            );
          })}
        </div>

        {!isFocused && !isFinished && (
          <div className="focus-overlay">
            <span>Cliquez ici pour activer la frappe au clavier</span>
          </div>
        )}
      </div>

      {/* Virtual Keyboard + Hands */}
      {settings.showKeyboard && (
        <div className="keyboard-section">
          <div className="keyboard-toggles-row">
            <label className="inline-toggle">
              <input
                type="checkbox"
                checked={settings.showFingerColors}
                onChange={(e) => onUpdateSettings({ showFingerColors: e.target.checked })}
              />
              Zones par doigt
            </label>
            <label className="inline-toggle">
              <input
                type="checkbox"
                checked={settings.showHandsGuide}
                onChange={(e) => onUpdateSettings({ showHandsGuide: e.target.checked })}
              />
              Guide visuel des mains
            </label>
            <span className="esc-hint">Raccourci : Échap pour recommencer</span>
          </div>

          <VirtualKeyboard
            layout={settings.layout}
            targetCombo={targetCombo}
            pressedKeyId={pressedKeyId}
            pressedNonce={pressedNonce}
            pressedError={pressedError}
            showFingerColors={settings.showFingerColors}
            showHandsGuide={settings.showHandsGuide}
          />
        </div>
      )}
    </div>
  );
};
