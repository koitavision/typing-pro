import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FileEdit,
  Flame,
  Gauge,
  Play,
  Sparkles,
  Star,
  Target,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CURRICULUM_EXERCISES,
  LEVEL_TITLES,
} from '../data/curriculum';
import {
  buildQuickPracticeExercise,
  buildDailyChallengeExercise,
  getWeakestKeys,
  QuickTestConfig,
} from '../utils/typingMetrics';
import { getLocalDateKey } from '../utils/storage';
import {
  ExerciseCategory,
  ExerciseTemplate,
  KeyboardLayoutId,
  UserProgress,
} from '../types/typing';

interface CurriculumViewProps {
  progress: UserProgress;
  layout: KeyboardLayoutId;
  dailyGoalMinutes: number;
  onSelectExercise: (exercise: ExerciseTemplate) => void;
  onStartAdaptive: () => void;
  onOpenCustomModal: () => void;
}

const FILTER_OPTIONS: { id: 'all' | ExerciseCategory; label: string }[] = [
  { id: 'all', label: 'Tout le parcours' },
  { id: 'fondamentaux', label: 'Rangée de repos' },
  { id: 'alphabet', label: 'Alphabet A–Z' },
  { id: 'accents-ponctuation', label: 'Accents & Chiffres' },
  { id: 'modeles-pro', label: 'Modèles pratiques' },
  { id: 'code', label: 'Mode Code' },
  { id: 'vitesse', label: 'Test Chrono' },
];

function DailyGoalRing({ seconds, goalMinutes }: { seconds: number; goalMinutes: number }) {
  const pct = Math.min(100, Math.round((seconds / (goalMinutes * 60)) * 100));
  const mins = Math.floor(seconds / 60);
  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="daily-ring-box" title={`Objectif du jour : ${mins} / 10 min`}>
      <svg width="60" height="60" viewBox="0 0 60 60" className="daily-ring-svg">
        <circle cx="30" cy="30" r={r} className="ring-track" />
        <circle
          cx="30"
          cy="30"
          r={r}
          className="ring-progress"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring-center">
        <strong>{pct}%</strong>
      </div>
    </div>
  );
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  progress,
  layout,
  dailyGoalMinutes,
  onSelectExercise,
  onStartAdaptive,
  onOpenCustomModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ExerciseCategory>('all');
  const [quickConfig, setQuickConfig] = useState<QuickTestConfig>({
    mode: 'time',
    value: 30,
    includePunctuation: false,
    includeNumbers: false,
  });

  const curriculumRecords = Object.entries(progress.completedExercises).filter(
    ([id]) => !id.startsWith('daily-challenge-')
  );
  const completedCount = curriculumRecords.filter(([, record]) => record.stars > 0).length;
  const totalStars = curriculumRecords.reduce((acc, [, record]) => acc + record.stars, 0);
  const maxStars = CURRICULUM_EXERCISES.length * 3;
  const weakKeys = useMemo(() => getWeakestKeys(progress.keyMastery, 5), [progress.keyMastery]);

  const todayIso = getLocalDateKey();
  const todaySeconds =
    progress.lastActiveDate === todayIso ? (progress.todayPracticeSeconds ?? 0) : 0;
  const dailyChallenge = buildDailyChallengeExercise(CURRICULUM_EXERCISES);
  const dailyChallengeCompleted = (progress.dailyChallengeDates ?? []).includes(todayIso);

  const nextRecommended = useMemo(() => {
    const firstUnfinished = CURRICULUM_EXERCISES.find(
      (ex) => !progress.completedExercises[ex.id] || progress.completedExercises[ex.id].stars === 0
    );
    return firstUnfinished ?? CURRICULUM_EXERCISES[0];
  }, [progress.completedExercises]);

  const filteredExercises = useMemo(() => {
    if (selectedCategory === 'all') return CURRICULUM_EXERCISES;
    return CURRICULUM_EXERCISES.filter((ex) => ex.category === selectedCategory);
  }, [selectedCategory]);

  const levels = useMemo(() => {
    const grouped = new Map<number, ExerciseTemplate[]>();
    for (const ex of filteredExercises) {
      const list = grouped.get(ex.level) ?? [];
      list.push(ex);
      grouped.set(ex.level, list);
    }
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredExercises]);

  return (
    <div className="curriculum-view view-enter">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-kicker">
            Méthode progressive · Clavier {layout.toUpperCase()}
          </span>
          <h1 className="hero-title">Apprenez la dactylographie de A à Z</h1>
          <p className="hero-desc">
            Des premiers repères tactiles F et J jusqu’aux e-mails professionnels, chiffres et
            code — progressez à votre rythme avec guidage visuel des dix doigts et lièvre de
            cadence.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onSelectExercise(nextRecommended)}
            >
              <Play size={16} fill="currentColor" />
              {completedCount > 0 ? 'Reprendre' : 'Commencer'} : {nextRecommended.title}
            </button>
            <button type="button" className="btn btn-outline" onClick={onOpenCustomModal}>
              <FileEdit size={16} />
              Créer un modèle libre
            </button>
          </div>
        </div>

        <div className="hero-stats-box">
          <div className="hero-stat">
            <span className="hero-stat-value">
              {completedCount} / {CURRICULUM_EXERCISES.length}
            </span>
            <span className="hero-stat-label">Modules validés</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">
              {totalStars} / {maxStars} ★
            </span>
            <span className="hero-stat-label">Étoiles obtenues</span>
          </div>
          <div className="hero-stat hero-stat-goal">
            <DailyGoalRing seconds={todaySeconds} goalMinutes={dailyGoalMinutes} />
            <div>
              <span className="hero-stat-value">
                <Flame size={16} className="inline-icon accent-text" /> {progress.streakDays} j
              </span>
              <span className="hero-stat-label">
                {Math.floor(todaySeconds / 60)}/{dailyGoalMinutes} min/jour
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="daily-challenge-card" aria-label="Défi quotidien">
        <div className="daily-challenge-icon">
          {dailyChallengeCompleted ? <CheckCircle2 size={22} /> : <CalendarDays size={22} />}
        </div>
        <div className="daily-challenge-copy">
          <div className="daily-challenge-heading">
            <h2>{dailyChallenge.title}</h2>
            <span className={`badge ${dailyChallengeCompleted ? 'badge-success' : 'badge-muted'}`}>
              {dailyChallengeCompleted ? 'Terminé aujourd’hui' : 'Nouveau défi'}
            </span>
          </div>
          <p>{dailyChallenge.subtitle}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onSelectExercise(dailyChallenge)}
        >
          <Play size={15} fill="currentColor" />
          {dailyChallengeCompleted ? 'Refaire le défi' : 'Relever le défi'}
        </button>
      </section>

      {/* Instant Quick Mode Studio Bar (Monkeytype / 10FastFingers style) */}
      <section className="quick-studio-bar" aria-label="Sprint libre instantané">
        <div className="quick-studio-left">
          <div className="quick-badge">
            <Gauge size={16} />
            <span>Sprint libre instantané</span>
          </div>

          <div className="quick-controls-group">
            <button
              type="button"
              className={`quick-chip ${quickConfig.mode === 'time' ? 'active' : ''}`}
              onClick={() => setQuickConfig((c) => ({ ...c, mode: 'time', value: 30 }))}
            >
              Chrono
            </button>
            <button
              type="button"
              className={`quick-chip ${quickConfig.mode === 'words' ? 'active' : ''}`}
              onClick={() => setQuickConfig((c) => ({ ...c, mode: 'words', value: 25 }))}
            >
              Mots
            </button>

            <span className="quick-sep" />

            {(quickConfig.mode === 'time' ? [15, 30, 60] : [15, 25, 50]).map((val) => (
              <button
                key={val}
                type="button"
                className={`quick-chip ${quickConfig.value === val ? 'active' : ''}`}
                onClick={() => setQuickConfig((c) => ({ ...c, value: val }))}
              >
                {val}
                {quickConfig.mode === 'time' ? 's' : ''}
              </button>
            ))}

            <span className="quick-sep" />

            <button
              type="button"
              className={`quick-chip ${quickConfig.includePunctuation ? 'active' : ''}`}
              onClick={() =>
                setQuickConfig((c) => ({ ...c, includePunctuation: !c.includePunctuation }))
              }
            >
              Ponctuation
            </button>
            <button
              type="button"
              className={`quick-chip ${quickConfig.includeNumbers ? 'active' : ''}`}
              onClick={() => setQuickConfig((c) => ({ ...c, includeNumbers: !c.includeNumbers }))}
            >
              Chiffres
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onSelectExercise(buildQuickPracticeExercise(quickConfig))}
        >
          <Zap size={15} />
          Lancer le sprint
        </button>
      </section>

      {/* Special Adaptive + Custom Template Strip */}
      <section className="special-cards-grid">
        <div className="special-card">
          <div className="special-card-icon accent">
            <Sparkles size={20} />
          </div>
          <div className="special-card-body">
            <h3>Entraînement adaptatif : touches faibles</h3>
            <p>
              {weakKeys.length > 0
                ? `Génère un exercice ciblé sur vos touches les plus fragiles : ${weakKeys
                    .map((k) => k.toUpperCase())
                    .join(', ')}.`
                : 'Pratiquez d’abord un module pour détecter vos touches faibles, ou lancez un atelier sur les lettres rares (Q, Z, X, K, W).'}
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onStartAdaptive}>
            Lancer l’atelier
          </button>
        </div>

        <div className="special-card">
          <div className="special-card-icon info">
            <FileEdit size={20} />
          </div>
          <div className="special-card-body">
            <h3>Modèle d’exercice personnalisé</h3>
            <p>
              Importez n’importe quel texte (e-mail, discours, fiche produit ou code source) et
              entraînez-vous en conditions réelles.
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onOpenCustomModal}>
            Coller un texte
          </button>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="filter-pills" role="tablist" aria-label="Filtrer les exercices">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === opt.id}
            className={`filter-pill ${selectedCategory === opt.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Levels & Exercise Cards */}
      <div className="levels-stack">
        {levels.map(([levelNum, exercises]) => {
          const meta = LEVEL_TITLES[levelNum];
          const doneInLevel = exercises.filter(
            (ex) => (progress.completedExercises[ex.id]?.stars ?? 0) > 0
          ).length;

          return (
            <section key={levelNum} className="level-block">
              <div className="level-header">
                <div>
                  <h2 className="level-title">{meta?.title ?? `Palier ${levelNum}`}</h2>
                  {meta?.subtitle && <p className="level-subtitle">{meta.subtitle}</p>}
                </div>
                <span className="level-progress-badge">
                  {doneInLevel} / {exercises.length} validés
                </span>
              </div>

              <div className="exercise-grid">
                {exercises.map((ex, idx) => {
                  const record = progress.completedExercises[ex.id];
                  const isRecommended = ex.id === nextRecommended.id;

                  return (
                    <article
                      key={ex.id}
                      style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                      className={`exercise-card card-stagger ${isRecommended ? 'recommended' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Démarrer l’exercice ${ex.order} : ${ex.title}`}
                      onClick={() => onSelectExercise(ex)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onSelectExercise(ex);
                        }
                      }}
                    >
                      <div className="ex-card-top">
                        <span className="badge badge-muted">
                          #{ex.order.toString().padStart(2, '0')} · {CATEGORY_LABELS[ex.category]}
                        </span>
                        <div className="ex-stars" aria-label={`${record?.stars ?? 0} étoiles`}>
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              size={14}
                              className={
                                n <= (record?.stars ?? 0) ? 'star-filled' : 'star-empty'
                              }
                              fill={n <= (record?.stars ?? 0) ? 'currentColor' : 'none'}
                            />
                          ))}
                        </div>
                      </div>

                      <h3 className="ex-title">{ex.title}</h3>
                      <p className="ex-subtitle">{ex.subtitle}</p>

                      {ex.focusKeys && ex.focusKeys.length > 0 && (
                        <div className="focus-keys-row">
                          {ex.focusKeys.slice(0, 7).map((k) => (
                            <span key={k} className="focus-key-chip">
                              {k.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="ex-card-footer">
                        <div className="ex-meta-items">
                          <span>
                            <Zap size={13} /> {ex.targetWpm} MPM
                          </span>
                          <span>
                            <Target size={13} /> {ex.minAccuracy}%
                          </span>
                          <span>
                            <Clock size={13} /> {ex.estimatedMinutes} min
                          </span>
                        </div>

                        {record ? (
                          <span className="ex-best-score">
                            Record : <strong>{record.bestWpm} MPM</strong>
                          </span>
                        ) : (
                          <span className="ex-start-link">Démarrer →</span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
