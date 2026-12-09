import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  RotateCcw,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { formatDuration, getKeyAvgTimeMs, getKeyErrorRate } from '../utils/typingMetrics';
import { ExerciseResult, ExerciseTemplate } from '../types/typing';

interface ResultModalProps {
  result: ExerciseResult;
  exercise: ExerciseTemplate;
  previousBestWpm: number;
  hasNextExercise: boolean;
  onReplay: () => void;
  onNext: () => void;
  onPracticeWeakKeys: () => void;
  onBackToCurriculum: () => void;
}

const CONFETTI_PIECES = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  left: `${6 + ((idx * 19) % 88)}%`,
  delay: `${(idx % 5) * 70}ms`,
  hue: ['#38bdf8', '#10b981', '#fbbf24', '#818cf8', '#f43f5e'][idx % 5],
}));

function SpeedSparkline({ result }: { result: ExerciseResult }) {
  const points = result.speedTimeline;
  if (points.length < 2) {
    return (
      <div className="chart-empty">
        Graphique détaillé disponible sur les exercices de plus de 2 secondes.
      </div>
    );
  }

  const width = 460;
  const height = 130;
  const padX = 28;
  const padY = 16;
  const maxWpm = Math.max(20, ...points.map((p) => Math.max(p.wpm, p.rawWpm)));
  const maxSec = Math.max(1, points[points.length - 1].second);

  const toX = (sec: number) => padX + (sec / maxSec) * (width - padX * 2);
  const toY = (wpm: number) => height - padY - (wpm / maxWpm) * (height - padY * 2);

  const netPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.second).toFixed(1)} ${toY(p.wpm).toFixed(1)}`)
    .join(' ');

  const rawPath = points
    .map(
      (p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.second).toFixed(1)} ${toY(p.rawWpm).toFixed(1)}`
    )
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="speed-chart-svg">
      <line x1={padX} y1={padY} x2={padX} y2={height - padY} className="chart-axis" />
      <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} className="chart-axis" />
      <text x={4} y={padY + 6} className="chart-label">
        {maxWpm}
      </text>
      <text x={8} y={height - padY} className="chart-label">
        0
      </text>
      <text x={width - padX - 18} y={height - 2} className="chart-label">
        {maxSec}s
      </text>

      <path
        d={rawPath}
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <path
        d={netPath}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="chart-line-draw"
      />
      {points.map((p) => (
        <circle key={p.second} cx={toX(p.second)} cy={toY(p.wpm)} r="2.8" fill="var(--accent)" />
      ))}
    </svg>
  );
}

export const ResultModal: React.FC<ResultModalProps> = ({
  result,
  exercise,
  previousBestWpm,
  hasNextExercise,
  onReplay,
  onNext,
  onPracticeWeakKeys,
  onBackToCurriculum,
}) => {
  const [animatedWpm, setAnimatedWpm] = useState(0);
  const isNewRecord = result.passed && result.wpm > previousBestWpm && result.wpm > 0;
  const showCelebration = result.passed && result.stars >= 2;

  useEffect(() => {
    let rafId = 0;
    const duration = 520;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimatedWpm(Math.round(result.wpm * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [result.wpm]);

  const keyEntries = Object.entries(result.keyStats)
    .filter(([k]) => k !== ' ')
    .sort((a, b) => getKeyErrorRate(b[1]) - getKeyErrorRate(a[1]))
    .slice(0, 14);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div className="modal-card modal-enter">
        {showCelebration && (
          <div className="confetti-layer" aria-hidden="true">
            {CONFETTI_PIECES.map((c) => (
              <span
                key={c.id}
                className="confetti-piece"
                style={{
                  left: c.left,
                  animationDelay: c.delay,
                  backgroundColor: c.hue,
                }}
              />
            ))}
          </div>
        )}

        <div className="result-header">
          <div>
            <div className="result-badges-row">
              <span className={`badge ${result.passed ? 'badge-success' : 'badge-warn'}`}>
                {result.passed ? (
                  <>
                    <CheckCircle2 size={14} /> Exercice validé
                  </>
                ) : (
                  <>Précision insuffisante (objectif {exercise.minAccuracy}%)</>
                )}
              </span>
              {isNewRecord && (
                <span className="badge badge-record">
                  <Trophy size={13} /> Nouveau record !
                </span>
              )}
            </div>
            <h2 id="result-title" className="result-title">
              {exercise.title}
            </h2>
          </div>

          <div className="stars-row" aria-label={`${result.stars} étoiles sur 3`}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={26}
                style={{ animationDelay: `${n * 110}ms` }}
                className={n <= result.stars ? 'star-filled star-pop' : 'star-empty'}
                fill={n <= result.stars ? 'currentColor' : 'none'}
              />
            ))}
          </div>
        </div>

        <div className="result-kpis">
          <div className="result-kpi primary">
            <span className="kpi-label">
              <Zap size={14} /> Vitesse nette
            </span>
            <span className="kpi-val">{animatedWpm} MPM</span>
            <span className="kpi-sub">
              {result.cpm} car./min · Brut {result.rawWpm}
            </span>
          </div>
          <div className="result-kpi">
            <span className="kpi-label">
              <Target size={14} /> Précision &amp; Régularité
            </span>
            <span className="kpi-val">{result.accuracy.toFixed(1)} %</span>
            <span className="kpi-sub">
              {result.consistency !== undefined
                ? `Régularité ${result.consistency.toFixed(0)}% · ${result.errorCount} err.`
                : `${result.errorCount} erreur(s)`}
            </span>
          </div>
          <div className="result-kpi">
            <span className="kpi-label">
              {result.maxCombo ? <Flame size={14} /> : <Award size={14} />}
              {result.maxCombo ? 'Combo & Durée' : 'Durée'}
            </span>
            <span className="kpi-val">{formatDuration(result.durationSec)}</span>
            <span className="kpi-sub">
              {result.maxCombo
                ? `Combo max ×${result.maxCombo} · ${result.correctChars} car.`
                : `${result.correctChars} car. validés`}
            </span>
          </div>
        </div>

        <div className="result-section">
          <div className="section-title-row">
            <h3>Évolution du rythme (MPM)</h3>
            <span className="chart-legend">
              <span className="legend-dot accent" /> Net
              <span className="legend-dot muted" /> Brut
            </span>
          </div>
          <SpeedSparkline result={result} />
        </div>

        {keyEntries.length > 0 && (
          <div className="result-section">
            <h3>Précision et latence par touche</h3>
            <div className="key-heatmap-pills">
              {keyEntries.map(([ch, stat]) => {
                const errRate = getKeyErrorRate(stat);
                const avgMs = getKeyAvgTimeMs(stat);
                const tone =
                  errRate > 0.15 ? 'heat-bad' : errRate > 0 ? 'heat-warn' : 'heat-good';
                return (
                  <div key={ch} className={`heat-pill ${tone}`}>
                    <span className="heat-char">{ch.toUpperCase()}</span>
                    <span className="heat-meta">
                      {Math.round((1 - errRate) * 100)}% · {avgMs}ms
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onBackToCurriculum}>
            Parcours
          </button>
          <button type="button" className="btn btn-outline" onClick={onPracticeWeakKeys}>
            Cibler touches faibles
          </button>
          <button type="button" className="btn btn-outline" onClick={onReplay}>
            <RotateCcw size={15} />
            Recommencer
          </button>
          {hasNextExercise && (
            <button type="button" className="btn btn-primary" onClick={onNext}>
              Exercice suivant
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
