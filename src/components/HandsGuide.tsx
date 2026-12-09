import React from 'react';
import { FINGER_COLORS, FINGER_LABELS } from '../data/keyboardLayouts';
import { FingerId } from '../types/typing';

interface HandsGuideProps {
  activeFingers: FingerId[];
  showColors: boolean;
}

interface FingerShape {
  id: FingerId;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
}

const LEFT_FINGERS: FingerShape[] = [
  { id: 'left-pinky', x: 14, y: 42, w: 14, h: 42, rotate: -10 },
  { id: 'left-ring', x: 32, y: 24, w: 15, h: 56, rotate: -4 },
  { id: 'left-middle', x: 51, y: 16, w: 16, h: 64, rotate: 0 },
  { id: 'left-index', x: 71, y: 26, w: 16, h: 55, rotate: 5 },
  { id: 'thumb', x: 92, y: 66, w: 16, h: 36, rotate: 32 },
];

const RIGHT_FINGERS: FingerShape[] = [
  { id: 'thumb', x: 12, y: 66, w: 16, h: 36, rotate: -32 },
  { id: 'right-index', x: 33, y: 26, w: 16, h: 55, rotate: -5 },
  { id: 'right-middle', x: 53, y: 16, w: 16, h: 64, rotate: 0 },
  { id: 'right-ring', x: 73, y: 24, w: 15, h: 56, rotate: 4 },
  { id: 'right-pinky', x: 92, y: 42, w: 14, h: 42, rotate: 10 },
];

function HandSvg({
  fingers,
  palmX,
  activeFingers,
  showColors,
  label,
}: {
  fingers: FingerShape[];
  palmX: number;
  activeFingers: FingerId[];
  showColors: boolean;
  label: string;
}) {
  return (
    <div className="hand-figure">
      <svg viewBox="0 0 120 128" className="hand-svg" aria-label={label}>
        {/* Palm */}
        <rect x={palmX} y="70" width="66" height="44" rx="18" className="hand-palm" />
        {/* Fingers */}
        {fingers.map((f) => {
          const isActive = activeFingers.includes(f.id);
          const color = showColors || isActive ? FINGER_COLORS[f.id] : 'var(--accent)';
          const cx = f.x + f.w / 2;
          const cy = f.y + f.h / 2;
          return (
            <g key={`${label}-${f.id}`} transform={`rotate(${f.rotate ?? 0} ${cx} ${cy})`}>
              <rect
                x={f.x}
                y={f.y}
                width={f.w}
                height={f.h}
                rx={f.w / 2}
                className={isActive ? 'finger-rect finger-active' : 'finger-rect'}
                fill={isActive ? color : 'var(--surface-3)'}
                stroke={isActive ? color : showColors ? color : 'var(--border)'}
                strokeWidth={isActive ? 2.5 : 1.5}
                opacity={isActive ? 1 : showColors ? 0.65 : 0.8}
              />
              {isActive && (
                <circle
                  cx={cx}
                  cy={f.y + 8}
                  r={3.5}
                  fill="#ffffff"
                  className="finger-tip-pulse"
                />
              )}
            </g>
          );
        })}
      </svg>
      <span className="hand-label">{label}</span>
    </div>
  );
}

export const HandsGuide: React.FC<HandsGuideProps> = ({ activeFingers, showColors }) => {
  const uniqueLabels = Array.from(new Set(activeFingers)).map((f) => FINGER_LABELS[f]);

  return (
    <div className="hands-guide">
      <HandSvg
        fingers={LEFT_FINGERS}
        palmX={22}
        activeFingers={activeFingers}
        showColors={showColors}
        label="Main gauche"
      />
      <div className="hands-center-info">
        <span className="hands-center-kicker">Doigt actif</span>
        <span className="hands-center-finger">
          {uniqueLabels.length > 0 ? uniqueLabels.join(' + ') : 'Position de repos (F / J)'}
        </span>
      </div>
      <HandSvg
        fingers={RIGHT_FINGERS}
        palmX={32}
        activeFingers={activeFingers}
        showColors={showColors}
        label="Main droite"
      />
    </div>
  );
};
