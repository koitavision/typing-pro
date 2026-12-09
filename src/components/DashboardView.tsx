import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Clock,
  Download,
  Flame,
  History,
  LockKeyhole,
  Target,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { CURRICULUM_EXERCISES } from '../data/curriculum';
import { getLocalDateKey, parseImportedProgress } from '../utils/storage';
import {
  formatDuration,
  getAchievementProgress,
  getKeyAvgTimeMs,
  getKeyErrorRate,
  getWeakestKeys,
} from '../utils/typingMetrics';
import { AppSettings, ExerciseResult, UserProgress } from '../types/typing';

interface DashboardViewProps {
  progress: UserProgress;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetProgress: () => void;
  onImportProgress: (imported: UserProgress) => void;
  onStartAdaptive: () => void;
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

function HistoryEvolutionChart({ history }: { history: ExerciseResult[] }) {
  const chronological = useMemo(() => [...history].slice(0, 20).reverse(), [history]);

  if (chronological.length < 2) {
    return (
      <div className="empty-state">
        Terminez au moins 2 séances pour afficher la courbe d’évolution de votre vitesse (MPM) et
        de votre précision.
      </div>
    );
  }

  const width = 760;
  const height = 190;
  const padX = 38;
  const padY = 22;
  const maxWpm = Math.max(30, ...chronological.map((h) => h.wpm + 10));
  const count = chronological.length;

  const toX = (idx: number) =>
    padX + (count === 1 ? 0 : (idx / (count - 1)) * (width - padX * 2));
  const toY = (wpm: number) => height - padY - (wpm / maxWpm) * (height - padY * 2);

  const linePath = chronological
    .map((item, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(idx).toFixed(1)} ${toY(item.wpm).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${toX(count - 1).toFixed(1)} ${(height - padY).toFixed(1)} L ${toX(0).toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="evolution-chart-svg">
      <defs>
        <linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0, 0.5, 1].map((frac) => {
        const y = height - padY - frac * (height - padY * 2);
        const val = Math.round(maxWpm * frac);
        return (
          <g key={frac}>
            <line x1={padX} y1={y} x2={width - padX} y2={y} className="chart-grid-line" />
            <text x={6} y={y + 4} className="chart-label">
              {val}
            </text>
          </g>
        );
      })}

      <path d={areaPath} fill="url(#evoGrad)" />
      <path
        d={linePath}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="chart-line-draw"
      />

      {chronological.map((item, idx) => (
        <g key={`${item.timestamp}-${idx}`}>
          <circle
            cx={toX(idx)}
            cy={toY(item.wpm)}
            r="4"
            fill="var(--surface-1)"
            stroke="var(--accent)"
            strokeWidth="2.4"
          >
            <title>{`${item.wpm} MPM · ${item.accuracy.toFixed(1)}% précision`}</title>
          </circle>
        </g>
      ))}
    </svg>
  );
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  settings,
  onUpdateSettings,
  onResetProgress,
  onImportProgress,
  onStartAdaptive,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [importNotice, setImportNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const history = progress.history;
    if (history.length === 0) {
      return {
        avgWpm: 0,
        bestWpm: 0,
        avgAccuracy: 0,
        sessions: 0,
      };
    }
    const avgWpm = Math.round(history.reduce((sum, h) => sum + h.wpm, 0) / history.length);
    const bestWpm = Math.max(...history.map((h) => h.wpm));
    const avgAccuracy =
      Math.round((history.reduce((sum, h) => sum + h.accuracy, 0) / history.length) * 10) / 10;

    return {
      avgWpm,
      bestWpm,
      avgAccuracy,
      sessions: history.length,
    };
  }, [progress.history]);

  const weakKeys = useMemo(() => getWeakestKeys(progress.keyMastery, 6), [progress.keyMastery]);
  const achievements = useMemo(() => getAchievementProgress(progress), [progress]);
  const todayKey = getLocalDateKey();
  const todaySeconds =
    progress.lastActiveDate === todayKey ? (progress.todayPracticeSeconds ?? 0) : 0;
  const dailyGoalSeconds = settings.dailyGoalMinutes * 60;
  const dailyGoalPercent = Math.min(100, Math.round((todaySeconds / dailyGoalSeconds) * 100));

  const handleReminderChange = async (intervalMinutes: number) => {
    if (intervalMinutes === 0) {
      onUpdateSettings({ practiceReminderMinutes: 0 });
      return;
    }
    if (typeof Notification === 'undefined') {
      setImportNotice({
        ok: false,
        text: 'Les notifications ne sont pas prises en charge par ce navigateur.',
      });
      return;
    }

    let permission: NotificationPermission;
    try {
      permission =
        Notification.permission === 'default'
          ? await Notification.requestPermission()
          : Notification.permission;
    } catch {
      setImportNotice({
        ok: false,
        text: 'Impossible de demander la permission de notification à ce navigateur.',
      });
      return;
    }
    if (permission !== 'granted') {
      onUpdateSettings({ practiceReminderMinutes: 0 });
      setImportNotice({
        ok: false,
        text: 'Autorisez les notifications du navigateur pour activer les rappels.',
      });
      return;
    }

    onUpdateSettings({ practiceReminderMinutes: intervalMinutes });
    setImportNotice({
      ok: true,
      text: `Rappel activé toutes les ${intervalMinutes} minutes lorsque le site est ouvert.`,
    });
  };

  const exerciseNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const ex of CURRICULUM_EXERCISES) {
      map[ex.id] = ex.title;
    }
    return map;
  }, []);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dactylopro-progression-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedProgress(text);
      if (!parsed) {
        setImportNotice({ ok: false, text: 'Fichier JSON invalide pour DactyloPro.' });
        return;
      }
      onImportProgress(parsed);
      setImportNotice({
        ok: true,
        text: `Progression importée (${parsed.history.length} séances restaurées).`,
      });
    } catch {
      setImportNotice({ ok: false, text: 'Impossible de lire le fichier sélectionné.' });
    }
  };

  return (
    <div className="dashboard-view view-enter">
      <div className="dashboard-header">
        <div>
          <h1>Tableau de progression &amp; Maîtrise A–Z</h1>
          <p>
            Suivez l’évolution de votre vitesse, votre précision par lettre et votre historique de
            séances.
          </p>
        </div>

        <div className="dashboard-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only-input"
            onChange={handleImportFile}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            Importer JSON
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExport}>
            <Download size={15} />
            Exporter JSON
          </button>
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-outline btn-sm danger-outline"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={15} />
              Réinitialiser
            </button>
          ) : (
            <div className="confirm-reset-pill">
              <span>Confirmer ?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Oui, effacer
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </div>

      {importNotice && (
        <div className={`notice-banner ${importNotice.ok ? 'notice-good' : 'notice-bad'}`}>
          <span>{importNotice.text}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setImportNotice(null)}>
            Fermer
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon accent">
            <Award size={20} />
          </div>
          <div>
            <span className="kpi-card-label">Record de vitesse</span>
            <span className="kpi-card-value">{stats.bestWpm} MPM</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon info">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="kpi-card-label">Vitesse moyenne</span>
            <span className="kpi-card-value">{stats.avgWpm} MPM</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon good">
            <Target size={20} />
          </div>
          <div>
            <span className="kpi-card-label">Précision moyenne</span>
            <span className="kpi-card-value">{stats.avgAccuracy.toFixed(1)} %</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon warn">
            <Clock size={20} />
          </div>
          <div>
            <span className="kpi-card-label">Temps cumulé</span>
            <span className="kpi-card-value">{formatDuration(progress.totalPracticeSeconds)}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon accent">
            <Flame size={20} />
          </div>
          <div>
            <span className="kpi-card-label">Série / Séances</span>
            <span className="kpi-card-value">
              {progress.streakDays} j · {stats.sessions}
            </span>
          </div>
        </div>
      </div>

      <section className="panel-card goals-panel">
        <div className="panel-header-row">
          <div>
            <h2>Objectifs et rappels</h2>
            <p className="panel-sub">Ajustez votre rythme de pratique selon vos habitudes.</p>
          </div>
        </div>
        <div className="goal-settings-grid">
          <label className="goal-setting-card">
            <span className="goal-setting-icon">
              <Target size={19} />
            </span>
            <span className="goal-setting-copy">
              <strong>Objectif quotidien</strong>
              <small>
                {Math.floor(todaySeconds / 60)} min pratiquées · {dailyGoalPercent}% de l’objectif
              </small>
              <span className="goal-progress-track" aria-hidden="true">
                <span style={{ width: `${dailyGoalPercent}%` }} />
              </span>
            </span>
            <select
              aria-label="Objectif quotidien en minutes"
              value={settings.dailyGoalMinutes}
              onChange={(event) =>
                onUpdateSettings({ dailyGoalMinutes: Number(event.target.value) })
              }
            >
              {[5, 10, 15, 20, 30, 45, 60].map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes} min/jour
                </option>
              ))}
            </select>
          </label>

          <label className="goal-setting-card">
            <span className="goal-setting-icon">
              <Bell size={19} />
            </span>
            <span className="goal-setting-copy">
              <strong>Rappels de pratique</strong>
              <small>Notification navigateur, uniquement lorsque le site reste ouvert.</small>
            </span>
            <select
              aria-label="Fréquence des rappels de pratique"
              value={settings.practiceReminderMinutes}
              onChange={(event) => void handleReminderChange(Number(event.target.value))}
            >
              <option value={0}>Désactivés</option>
              <option value={30}>Toutes les 30 min</option>
              <option value={60}>Toutes les heures</option>
              <option value={120}>Toutes les 2 h</option>
            </select>
          </label>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h2>Succès et badges</h2>
            <p className="panel-sub">
              Continuez à pratiquer pour débloquer de nouveaux jalons.
            </p>
          </div>
          <span className="badge badge-muted">
            {achievements.filter((item) => item.current >= item.target).length} / {achievements.length}{' '}
            débloqués
          </span>
        </div>
        <div className="achievements-grid">
          {achievements.map((achievement) => {
            const unlocked = achievement.current >= achievement.target;
            return (
              <article
                key={achievement.id}
                className={`achievement-card ${unlocked ? 'unlocked' : 'locked'}`}
              >
                <span className="achievement-icon">
                  {unlocked ? <Award size={20} /> : <LockKeyhole size={18} />}
                </span>
                <div className="achievement-copy">
                  <strong>{achievement.title}</strong>
                  <small>{achievement.description}</small>
                  {!unlocked && (
                    <span className="achievement-progress">
                      {achievement.current} / {achievement.target}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Evolution Chart */}
      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h2>Courbe d’évolution de la vitesse (20 dernières séances)</h2>
            <p className="panel-sub">Visualisez votre progression de MPM au fil des entraînements.</p>
          </div>
        </div>
        <HistoryEvolutionChart history={progress.history} />
      </section>

      {/* A-Z Mastery Grid */}
      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h2>Maîtrise de l’alphabet de A à Z</h2>
            <p className="panel-sub">
              Chaque tuile reflète votre précision et votre temps de réaction cumulés sur la lettre.
            </p>
          </div>
          {weakKeys.length > 0 && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onStartAdaptive}>
              Travailler : {weakKeys.slice(0, 4).map((k) => k.toUpperCase()).join(' · ')}
            </button>
          )}
        </div>

        <div className="alphabet-grid">
          {ALPHABET.map((letter) => {
            const stat = progress.keyMastery[letter];
            if (!stat || stat.attempts === 0) {
              return (
                <div key={letter} className="alpha-tile unpracticed" title="Non encore pratiquée">
                  <span className="alpha-letter">{letter.toUpperCase()}</span>
                  <span className="alpha-meta">—</span>
                </div>
              );
            }

            const acc = Math.round((1 - getKeyErrorRate(stat)) * 100);
            const avgMs = getKeyAvgTimeMs(stat);
            const tier =
              acc >= 95 && avgMs <= 340 ? 'mastered' : acc >= 88 ? 'progressing' : 'weak';

            return (
              <div
                key={letter}
                className={`alpha-tile ${tier}`}
                title={`${stat.attempts} frappes · ${acc}% précision · ${avgMs}ms/touche`}
              >
                <span className="alpha-letter">{letter.toUpperCase()}</span>
                <span className="alpha-meta">
                  {acc}% · {avgMs}ms
                </span>
              </div>
            );
          })}
        </div>

        <div className="alpha-legend">
          <span className="alpha-legend-item">
            <span className="swatch unpracticed" /> Non pratiquée
          </span>
          <span className="alpha-legend-item">
            <span className="swatch weak" /> À consolider (&lt; 88%)
          </span>
          <span className="alpha-legend-item">
            <span className="swatch progressing" /> En progrès
          </span>
          <span className="alpha-legend-item">
            <span className="swatch mastered" /> Maîtrisée (≥ 95% &amp; rapide)
          </span>
        </div>
      </section>

      {/* Session History */}
      <section className="panel-card">
        <div className="panel-header-row">
          <div className="modal-title-inline">
            <History size={18} />
            <h2>Historique des séances récentes</h2>
          </div>
        </div>

        {progress.history.length === 0 ? (
          <div className="empty-state">
            Aucune séance enregistrée pour l’instant. Lancez un exercice dans le parcours pour voir
            apparaître vos statistiques détaillées !
          </div>
        ) : (
          <div className="table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Exercice</th>
                  <th>Clavier</th>
                  <th>MPM</th>
                  <th>Précision</th>
                  <th>Durée</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {progress.history.slice(0, 15).map((item, idx) => (
                  <tr key={`${item.timestamp}-${idx}`}>
                    <td>
                      {new Date(item.timestamp).toLocaleString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="td-title">
                      {exerciseNameMap[item.exerciseId] ??
                        (item.exerciseId.startsWith('daily-challenge-')
                          ? 'Défi quotidien'
                          : 'Atelier personnalisé / adaptatif')}
                    </td>
                    <td>
                      <span className="badge badge-muted">{item.layout.toUpperCase()}</span>
                    </td>
                    <td>
                      <strong>{item.wpm}</strong> MPM
                    </td>
                    <td>{item.accuracy.toFixed(1)} %</td>
                    <td>{formatDuration(item.durationSec)}</td>
                    <td>
                      {'★'.repeat(item.stars)}
                      {'☆'.repeat(3 - item.stars)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
