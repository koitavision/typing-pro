import React from 'react';
import {
  FINGER_COLORS,
  FINGER_LABELS,
  getKeyboardRows,
} from '../data/keyboardLayouts';
import { FingerId, KeyComboGuide, KeyboardLayoutId } from '../types/typing';
import { HandsGuide } from './HandsGuide';

interface VirtualKeyboardProps {
  layout: KeyboardLayoutId;
  targetCombo: KeyComboGuide | null;
  pressedKeyId: string | null;
  pressedNonce?: number;
  pressedError: boolean;
  showFingerColors: boolean;
  showHandsGuide: boolean;
}

const LEGEND_FINGERS: { id: FingerId; short: string }[] = [
  { id: 'left-pinky', short: 'Auric. G' },
  { id: 'left-ring', short: 'Annul. G' },
  { id: 'left-middle', short: 'Maj. G' },
  { id: 'left-index', short: 'Index G' },
  { id: 'thumb', short: 'Pouces' },
  { id: 'right-index', short: 'Index D' },
  { id: 'right-middle', short: 'Maj. D' },
  { id: 'right-ring', short: 'Annul. D' },
  { id: 'right-pinky', short: 'Auric. D' },
];

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  layout,
  targetCombo,
  pressedKeyId,
  pressedNonce = 0,
  pressedError,
  showFingerColors,
  showHandsGuide,
}) => {
  const rows = getKeyboardRows(layout);
  const activeFingers: FingerId[] = targetCombo
    ? [targetCombo.primaryFinger, ...targetCombo.modifierFingers]
    : [];

  return (
    <div className="keyboard-panel">
      <div className="keyboard-grid" role="img" aria-label={`Clavier virtuel ${layout.toUpperCase()}`}>
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="keyboard-row">
            {row.map((keyDef) => {
              const isPrimaryTarget = targetCombo?.primaryKeyId === keyDef.id;
              const isModifierTarget = targetCombo?.modifierKeyIds.includes(keyDef.id) ?? false;
              const isDeadTarget = targetCombo?.deadKeyId === keyDef.id;
              const isPressed = pressedKeyId === keyDef.id;
              const fingerColor = FINGER_COLORS[keyDef.finger];

              const classNames = [
                'keycap',
                keyDef.isModifier ? 'keycap-modifier' : '',
                isPrimaryTarget ? 'keycap-target' : '',
                isModifierTarget || isDeadTarget ? 'keycap-target-mod' : '',
                isPressed ? (pressedError ? 'keycap-error' : 'keycap-pressed') : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={keyDef.id}
                  className={classNames}
                  style={{
                    flexGrow: keyDef.width ?? 1,
                    flexBasis: 0,
                    ['--finger-color' as string]: fingerColor,
                    borderBottomColor:
                      showFingerColors && !keyDef.isModifier ? fingerColor : undefined,
                  }}
                  title={`${keyDef.label} · ${FINGER_LABELS[keyDef.finger]}`}
                >
                  {keyDef.shiftLabel && (
                    <span className="keycap-sub keycap-shift-label">{keyDef.shiftLabel}</span>
                  )}
                  <span className="keycap-main">{keyDef.label}</span>
                  {keyDef.altGrLabel && (
                    <span className="keycap-sub keycap-altgr-label">{keyDef.altGrLabel}</span>
                  )}
                  {keyDef.isHomeBump && <span className="keycap-bump" aria-hidden="true" />}
                  {isPressed && (
                    <span
                      key={pressedNonce}
                      className={`keycap-ripple ${pressedError ? 'ripple-err' : 'ripple-ok'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {showFingerColors && (
        <div className="finger-legend">
          {LEGEND_FINGERS.map((item) => (
            <span key={item.id} className="finger-legend-item">
              <span
                className="finger-dot"
                style={{ backgroundColor: FINGER_COLORS[item.id] }}
              />
              {item.short}
            </span>
          ))}
        </div>
      )}

      {showHandsGuide && (
        <HandsGuide activeFingers={activeFingers} showColors={showFingerColors} />
      )}
    </div>
  );
};
