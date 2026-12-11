import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Palette,
} from 'lucide-react';
import { CURRICULUM_EXERCISES } from './data/curriculum';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  loadSettings,
  mergeExerciseResult,
  saveProgress,
  saveSettings,
} from './utils/storage';
import { buildAdaptiveExercise } from './utils/typingMetrics';
import {
  AppSettings,
  ExerciseResult,
  ExerciseTemplate,
  ThemePreset,
  UserProgress,
} from './types/typing';
import { CurriculumView } from './components/CurriculumView';
import { CustomExerciseModal } from './components/CustomExerciseModal';
import { DashboardView } from './components/DashboardView';
import { PostureGuideView } from './components/PostureGuideView';
import { ResultModal } from './components/ResultModal';
import { TypingStage } from './components/TypingStage';

type ActiveTab = 'curriculum' | 'dashboard' | 'guide';

const THEME_PRESETS: {
  id: ThemePreset;
  label: string;
  color: string;
  accent2: string;
  mode: 'dark' | 'light';
}[] = [
  { id: 'nocturne', label: 'Nocturne Cyan', color: '#38bdf8', accent2: '#6366f1', mode: 'dark' },
  { id: 'indigo', label: 'Indigo Néon', color: '#818cf8', accent2: '#ec4899', mode: 'dark' },
  { id: 'emerald', label: 'Émeraude Studio', color: '#34d399', accent2: '#06b6d4', mode: 'dark' },
  { id: 'innov', label: 'Innov · Bleu & Orange', color: '#60a5fa', accent2: '#fb923c', mode: 'dark' },
  { id: 'paper', label: 'Papier Clair', color: '#0284c7', accent2: '#4f46e5', mode: 'light' },
];

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<ActiveTab>('curriculum');
  const [activeExercise, setActiveExercise] = useState<ExerciseTemplate | null>(null);
  const [sessionNonce, setSessionNonce] = useState(0);
  const [lastResult, setLastResult] = useState<ExerciseResult | null>(null);
  const [previousBestWpm, setPreviousBestWpm] = useState(0);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const preset = settings.themePreset ?? (settings.theme === 'light' ? 'paper' : 'nocturne');
    const mode = preset === 'paper' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.setAttribute('data-preset', preset);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const intervalMinutes = settings.practiceReminderMinutes;
    if (
      intervalMinutes <= 0 ||
      typeof Notification === 'undefined' ||
      Notification.permission !== 'granted'
    ) {
      return;
    }

    let lastReminderAt = Date.now();
    const timerId = window.setInterval(() => {
      if (Date.now() - lastReminderAt < intervalMinutes * 60_000) return;
      new Notification('Petite pause d’entraînement ?', {
        body: 'Quelques minutes de dactylographie suffisent pour garder le rythme.',
      });
      lastReminderAt = Date.now();
    }, 60_000);

    return () => window.clearInterval(timerId);
  }, [settings.practiceReminderMinutes]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectExercise = useCallback((exercise: ExerciseTemplate) => {
    setLastResult(null);
    setActiveExercise(exercise);
    setSessionNonce((n) => n + 1);
  }, []);

  const handleStartAdaptive = useCallback(() => {
    const adaptive = buildAdaptiveExercise(progress.keyMastery);
    handleSelectExercise(adaptive);
  }, [handleSelectExercise, progress.keyMastery]);

  const handleCompleteExercise = useCallback((result: ExerciseResult) => {
    const prevBest = progressRef.current.completedExercises[result.exerciseId]?.bestWpm ?? 0;
    setPreviousBestWpm(prevBest);
    setProgress((prev) => mergeExerciseResult(prev, result));
    setLastResult(result);
  }, []);

  const nextExercise = useMemo(() => {
    if (!activeExercise) return null;
    const idx = CURRICULUM_EXERCISES.findIndex((ex) => ex.id === activeExercise.id);
    if (idx === -1 || idx + 1 >= CURRICULUM_EXERCISES.length) return null;
    return CURRICULUM_EXERCISES[idx + 1];
  }, [activeExercise]);

  const handleReplay = () => {
    setLastResult(null);
    setSessionNonce((n) => n + 1);
  };

  const handleNext = () => {
    if (!nextExercise) return;
    handleSelectExercise(nextExercise);
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    saveProgress(DEFAULT_PROGRESS);
  };

  const handleImportProgress = (imported: UserProgress) => {
    setProgress(imported);
    saveProgress(imported);
  };

  const currentPreset = settings.themePreset ?? 'nocturne';

  return (
    <div className="app-shell">
      <div className="ambient-glow" aria-hidden="true" />

      {/* Top Navigation */}
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => {
              setActiveExercise(null);
              setLastResult(null);
              setActiveTab('curriculum');
            }}
          >
            <span className="brand-mark">
              <img src="/favicon.svg" alt="" className="brand-logo-img" />
            </span>
            <span className="brand-text">
              <strong className="brand-wordmark" aria-label="Innov-dactylo">
                {'Innov-dactylo'.split('').map((letter, index) => (
                  <span
                    key={`${letter}-${index}`}
                    aria-hidden="true"
                    style={{ animationDelay: `${index * 45}ms` }}
                  >
                    {letter}
                  </span>
                ))}
              </strong>
              <small>DactyloPro · Studio A–Z</small>
            </span>
          </button>

          {!activeExercise && (
            <nav className="main-nav" aria-label="Navigation principale">
              <button
                type="button"
                className={`nav-link ${activeTab === 'curriculum' ? 'active' : ''}`}
                onClick={() => setActiveTab('curriculum')}
              >
                <Compass size={16} />
                Parcours &amp; Modèles
              </button>
              <button
                type="button"
                className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                <BarChart3 size={16} />
                Statistiques A–Z
              </button>
              <button
                type="button"
                className={`nav-link ${activeTab === 'guide' ? 'active' : ''}`}
                onClick={() => setActiveTab('guide')}
              >
                <BookOpen size={16} />
                Méthode &amp; Posture
              </button>
            </nav>
          )}

          <div className="topbar-right">
            <div className="segmented-control" role="group" aria-label="Disposition clavier">
              <button
                type="button"
                className={`seg-btn ${settings.layout === 'azerty' ? 'active' : ''}`}
                onClick={() => updateSettings({ layout: 'azerty' })}
              >
                AZERTY
              </button>
              <button
                type="button"
                className={`seg-btn ${settings.layout === 'qwerty' ? 'active' : ''}`}
                onClick={() => updateSettings({ layout: 'qwerty' })}
              >
                QWERTY
              </button>
            </div>

            <div className="theme-swatches" role="group" aria-label="Palette visuelle">
              <Palette size={14} className="swatch-icon" />
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  aria-label={preset.label}
                  className={`theme-swatch-btn ${currentPreset === preset.id ? 'active' : ''}`}
                  style={{
                    ['--swatch-color' as string]: preset.color,
                    ['--swatch-accent-2' as string]: preset.accent2,
                  }}
                  onClick={() =>
                    updateSettings({
                      themePreset: preset.id,
                      theme: preset.mode,
                    })
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {activeExercise ? (
          <TypingStage
            key={`${activeExercise.id}-${sessionNonce}`}
            exercise={activeExercise}
            settings={settings}
            onUpdateSettings={updateSettings}
            onBack={() => {
              setLastResult(null);
              setActiveExercise(null);
            }}
            onComplete={handleCompleteExercise}
          />
        ) : activeTab === 'curriculum' ? (
          <CurriculumView
            progress={progress}
            layout={settings.layout}
            dailyGoalMinutes={settings.dailyGoalMinutes}
            onSelectExercise={handleSelectExercise}
            onStartAdaptive={handleStartAdaptive}
            onOpenCustomModal={() => setShowCustomModal(true)}
          />
        ) : activeTab === 'dashboard' ? (
          <DashboardView
            progress={progress}
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetProgress={handleResetProgress}
            onImportProgress={handleImportProgress}
            onStartAdaptive={handleStartAdaptive}
          />
        ) : (
          <PostureGuideView
            layout={settings.layout}
            onStartFirstLesson={() => handleSelectExercise(CURRICULUM_EXERCISES[0])}
          />
        )}
      </main>

      {/* Modals */}
      {lastResult && activeExercise && (
        <ResultModal
          result={lastResult}
          exercise={activeExercise}
          previousBestWpm={previousBestWpm}
          hasNextExercise={Boolean(nextExercise)}
          onReplay={handleReplay}
          onNext={handleNext}
          onPracticeWeakKeys={handleStartAdaptive}
          onBackToCurriculum={() => {
            setLastResult(null);
            setActiveExercise(null);
          }}
        />
      )}

      {showCustomModal && (
        <CustomExerciseModal
          onClose={() => setShowCustomModal(false)}
          onStartCustom={(customEx) => {
            setShowCustomModal(false);
            handleSelectExercise(customEx);
          }}
        />
      )}
    </div>
  );
}

export default App;
