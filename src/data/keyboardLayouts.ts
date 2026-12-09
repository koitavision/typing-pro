import { FingerId, HandSide, KeyComboGuide, KeyDef, KeyboardLayoutId } from '../types/typing';

export const FINGER_LABELS: Record<FingerId, string> = {
  'left-pinky': 'Auriculaire gauche',
  'left-ring': 'Annulaire gauche',
  'left-middle': 'Majeur gauche',
  'left-index': 'Index gauche',
  thumb: 'Pouce (Espace)',
  'right-index': 'Index droit',
  'right-middle': 'Majeur droit',
  'right-ring': 'Annulaire droit',
  'right-pinky': 'Auriculaire droit',
};

export const FINGER_COLORS: Record<FingerId, string> = {
  'left-pinky': '#f43f5e',
  'left-ring': '#f97316',
  'left-middle': '#eab308',
  'left-index': '#10b981',
  thumb: '#6366f1',
  'right-index': '#06b6d4',
  'right-middle': '#3b82f6',
  'right-ring': '#8b5cf6',
  'right-pinky': '#ec4899',
};

export const AZERTY_ROWS: KeyDef[][] = [
  [
    { id: 'az-sq', label: '²', finger: 'left-pinky', hand: 'left', width: 1 },
    { id: 'az-1', label: '&', shiftLabel: '1', finger: 'left-pinky', hand: 'left' },
    { id: 'az-2', label: 'é', shiftLabel: '2', altGrLabel: '~', finger: 'left-ring', hand: 'left' },
    { id: 'az-3', label: '"', shiftLabel: '3', altGrLabel: '#', finger: 'left-middle', hand: 'left' },
    { id: 'az-4', label: "'", shiftLabel: '4', altGrLabel: '{', finger: 'left-index', hand: 'left' },
    { id: 'az-5', label: '(', shiftLabel: '5', altGrLabel: '[', finger: 'left-index', hand: 'left' },
    { id: 'az-6', label: '-', shiftLabel: '6', altGrLabel: '|', finger: 'right-index', hand: 'right' },
    { id: 'az-7', label: 'è', shiftLabel: '7', altGrLabel: '`', finger: 'right-index', hand: 'right' },
    { id: 'az-8', label: '_', shiftLabel: '8', altGrLabel: '\\', finger: 'right-middle', hand: 'right' },
    { id: 'az-9', label: 'ç', shiftLabel: '9', altGrLabel: '^', finger: 'right-ring', hand: 'right' },
    { id: 'az-0', label: 'à', shiftLabel: '0', altGrLabel: '@', finger: 'right-pinky', hand: 'right' },
    { id: 'az-paren', label: ')', shiftLabel: '°', altGrLabel: ']', finger: 'right-pinky', hand: 'right' },
    { id: 'az-eq', label: '=', shiftLabel: '+', altGrLabel: '}', finger: 'right-pinky', hand: 'right' },
    { id: 'backspace', label: '⌫', finger: 'right-pinky', hand: 'right', width: 2, isModifier: true },
  ],
  [
    { id: 'tab', label: 'Tab ⇥', finger: 'left-pinky', hand: 'left', width: 1.5, isModifier: true },
    { id: 'az-a', label: 'A', finger: 'left-pinky', hand: 'left' },
    { id: 'az-z', label: 'Z', finger: 'left-ring', hand: 'left' },
    { id: 'az-e', label: 'E', altGrLabel: '€', finger: 'left-middle', hand: 'left' },
    { id: 'az-r', label: 'R', finger: 'left-index', hand: 'left' },
    { id: 'az-t', label: 'T', finger: 'left-index', hand: 'left' },
    { id: 'az-y', label: 'Y', finger: 'right-index', hand: 'right' },
    { id: 'az-u', label: 'U', finger: 'right-index', hand: 'right' },
    { id: 'az-i', label: 'I', finger: 'right-middle', hand: 'right' },
    { id: 'az-o', label: 'O', finger: 'right-ring', hand: 'right' },
    { id: 'az-p', label: 'P', finger: 'right-pinky', hand: 'right' },
    { id: 'az-caret', label: '^', shiftLabel: '¨', finger: 'right-pinky', hand: 'right' },
    { id: 'az-dollar', label: '$', shiftLabel: '£', altGrLabel: '¤', finger: 'right-pinky', hand: 'right' },
    { id: 'enter-top', label: '↵', finger: 'right-pinky', hand: 'right', width: 1.5, isModifier: true },
  ],
  [
    { id: 'caps', label: 'Verr Maj', finger: 'left-pinky', hand: 'left', width: 1.75, isModifier: true },
    { id: 'az-q', label: 'Q', finger: 'left-pinky', hand: 'left' },
    { id: 'az-s', label: 'S', finger: 'left-ring', hand: 'left' },
    { id: 'az-d', label: 'D', finger: 'left-middle', hand: 'left' },
    { id: 'az-f', label: 'F', finger: 'left-index', hand: 'left', isHomeBump: true },
    { id: 'az-g', label: 'G', finger: 'left-index', hand: 'left' },
    { id: 'az-h', label: 'H', finger: 'right-index', hand: 'right' },
    { id: 'az-j', label: 'J', finger: 'right-index', hand: 'right', isHomeBump: true },
    { id: 'az-k', label: 'K', finger: 'right-middle', hand: 'right' },
    { id: 'az-l', label: 'L', finger: 'right-ring', hand: 'right' },
    { id: 'az-m', label: 'M', finger: 'right-pinky', hand: 'right' },
    { id: 'az-ugrave', label: 'ù', shiftLabel: '%', finger: 'right-pinky', hand: 'right' },
    { id: 'az-star', label: '*', shiftLabel: 'µ', finger: 'right-pinky', hand: 'right' },
    { id: 'enter', label: 'Entrée', finger: 'right-pinky', hand: 'right', width: 1.25, isModifier: true },
  ],
  [
    { id: 'shift-left', label: '⇧ Maj', finger: 'left-pinky', hand: 'left', width: 1.25, isModifier: true },
    { id: 'az-lt', label: '<', shiftLabel: '>', finger: 'left-pinky', hand: 'left' },
    { id: 'az-w', label: 'W', finger: 'left-pinky', hand: 'left' },
    { id: 'az-x', label: 'X', finger: 'left-ring', hand: 'left' },
    { id: 'az-c', label: 'C', finger: 'left-middle', hand: 'left' },
    { id: 'az-v', label: 'V', finger: 'left-index', hand: 'left' },
    { id: 'az-b', label: 'B', finger: 'left-index', hand: 'left' },
    { id: 'az-n', label: 'N', finger: 'right-index', hand: 'right' },
    { id: 'az-comma', label: ',', shiftLabel: '?', finger: 'right-index', hand: 'right' },
    { id: 'az-semi', label: ';', shiftLabel: '.', finger: 'right-middle', hand: 'right' },
    { id: 'az-colon', label: ':', shiftLabel: '/', finger: 'right-ring', hand: 'right' },
    { id: 'az-bang', label: '!', shiftLabel: '§', finger: 'right-pinky', hand: 'right' },
    { id: 'shift-right', label: 'Maj ⇧', finger: 'right-pinky', hand: 'right', width: 2.75, isModifier: true },
  ],
  [
    { id: 'ctrl-left', label: 'Ctrl', finger: 'left-pinky', hand: 'left', width: 1.5, isModifier: true },
    { id: 'alt-left', label: 'Alt', finger: 'thumb', hand: 'left', width: 1.5, isModifier: true },
    { id: 'space', label: 'Espace', finger: 'thumb', hand: 'both', width: 7 },
    { id: 'alt-gr', label: 'AltGr', finger: 'thumb', hand: 'right', width: 1.5, isModifier: true },
    { id: 'ctrl-right', label: 'Ctrl', finger: 'right-pinky', hand: 'right', width: 3.5, isModifier: true },
  ],
];

export const QWERTY_ROWS: KeyDef[][] = [
  [
    { id: 'qw-grave', label: '`', shiftLabel: '~', finger: 'left-pinky', hand: 'left' },
    { id: 'qw-1', label: '1', shiftLabel: '!', finger: 'left-pinky', hand: 'left' },
    { id: 'qw-2', label: '2', shiftLabel: '@', finger: 'left-ring', hand: 'left' },
    { id: 'qw-3', label: '3', shiftLabel: '#', finger: 'left-middle', hand: 'left' },
    { id: 'qw-4', label: '4', shiftLabel: '$', finger: 'left-index', hand: 'left' },
    { id: 'qw-5', label: '5', shiftLabel: '%', finger: 'left-index', hand: 'left' },
    { id: 'qw-6', label: '6', shiftLabel: '^', finger: 'right-index', hand: 'right' },
    { id: 'qw-7', label: '7', shiftLabel: '&', finger: 'right-index', hand: 'right' },
    { id: 'qw-8', label: '8', shiftLabel: '*', finger: 'right-middle', hand: 'right' },
    { id: 'qw-9', label: '9', shiftLabel: '(', finger: 'right-ring', hand: 'right' },
    { id: 'qw-0', label: '0', shiftLabel: ')', finger: 'right-pinky', hand: 'right' },
    { id: 'qw-minus', label: '-', shiftLabel: '_', finger: 'right-pinky', hand: 'right' },
    { id: 'qw-eq', label: '=', shiftLabel: '+', finger: 'right-pinky', hand: 'right' },
    { id: 'backspace', label: '⌫', finger: 'right-pinky', hand: 'right', width: 2, isModifier: true },
  ],
  [
    { id: 'tab', label: 'Tab ⇥', finger: 'left-pinky', hand: 'left', width: 1.5, isModifier: true },
    { id: 'qw-q', label: 'Q', finger: 'left-pinky', hand: 'left' },
    { id: 'qw-w', label: 'W', finger: 'left-ring', hand: 'left' },
    { id: 'qw-e', label: 'E', finger: 'left-middle', hand: 'left' },
    { id: 'qw-r', label: 'R', finger: 'left-index', hand: 'left' },
    { id: 'qw-t', label: 'T', finger: 'left-index', hand: 'left' },
    { id: 'qw-y', label: 'Y', finger: 'right-index', hand: 'right' },
    { id: 'qw-u', label: 'U', finger: 'right-index', hand: 'right' },
    { id: 'qw-i', label: 'I', finger: 'right-middle', hand: 'right' },
    { id: 'qw-o', label: 'O', finger: 'right-ring', hand: 'right' },
    { id: 'qw-p', label: 'P', finger: 'right-pinky', hand: 'right' },
    { id: 'qw-lbrack', label: '[', shiftLabel: '{', finger: 'right-pinky', hand: 'right' },
    { id: 'qw-rbrack', label: ']', shiftLabel: '}', finger: 'right-pinky', hand: 'right' },
    { id: 'qw-bslash', label: '\\', shiftLabel: '|', finger: 'right-pinky', hand: 'right', width: 1.5 },
  ],
  [
    { id: 'caps', label: 'Caps', finger: 'left-pinky', hand: 'left', width: 1.75, isModifier: true },
    { id: 'qw-a', label: 'A', finger: 'left-pinky', hand: 'left' },
    { id: 'qw-s', label: 'S', finger: 'left-ring', hand: 'left' },
    { id: 'qw-d', label: 'D', finger: 'left-middle', hand: 'left' },
    { id: 'qw-f', label: 'F', finger: 'left-index', hand: 'left', isHomeBump: true },
    { id: 'qw-g', label: 'G', finger: 'left-index', hand: 'left' },
    { id: 'qw-h', label: 'H', finger: 'right-index', hand: 'right' },
    { id: 'qw-j', label: 'J', finger: 'right-index', hand: 'right', isHomeBump: true },
    { id: 'qw-k', label: 'K', finger: 'right-middle', hand: 'right' },
    { id: 'qw-l', label: 'L', finger: 'right-ring', hand: 'right' },
    { id: 'qw-semi', label: ';', shiftLabel: ':', finger: 'right-pinky', hand: 'right' },
    { id: 'qw-quot', label: "'", shiftLabel: '"', finger: 'right-pinky', hand: 'right' },
    { id: 'enter', label: 'Enter', finger: 'right-pinky', hand: 'right', width: 2.25, isModifier: true },
  ],
  [
    { id: 'shift-left', label: '⇧ Shift', finger: 'left-pinky', hand: 'left', width: 2.25, isModifier: true },
    { id: 'qw-z', label: 'Z', finger: 'left-pinky', hand: 'left' },
    { id: 'qw-x', label: 'X', finger: 'left-ring', hand: 'left' },
    { id: 'qw-c', label: 'C', finger: 'left-middle', hand: 'left' },
    { id: 'qw-v', label: 'V', finger: 'left-index', hand: 'left' },
    { id: 'qw-b', label: 'B', finger: 'left-index', hand: 'left' },
    { id: 'qw-n', label: 'N', finger: 'right-index', hand: 'right' },
    { id: 'qw-m', label: 'M', finger: 'right-index', hand: 'right' },
    { id: 'qw-comma', label: ',', shiftLabel: '<', finger: 'right-middle', hand: 'right' },
    { id: 'qw-dot', label: '.', shiftLabel: '>', finger: 'right-ring', hand: 'right' },
    { id: 'qw-slash', label: '/', shiftLabel: '?', finger: 'right-pinky', hand: 'right' },
    { id: 'shift-right', label: 'Shift ⇧', finger: 'right-pinky', hand: 'right', width: 2.75, isModifier: true },
  ],
  [
    { id: 'ctrl-left', label: 'Ctrl', finger: 'left-pinky', hand: 'left', width: 1.5, isModifier: true },
    { id: 'alt-left', label: 'Alt', finger: 'thumb', hand: 'left', width: 1.5, isModifier: true },
    { id: 'space', label: 'Space', finger: 'thumb', hand: 'both', width: 7 },
    { id: 'alt-right', label: 'Alt', finger: 'thumb', hand: 'right', width: 1.5, isModifier: true },
    { id: 'ctrl-right', label: 'Ctrl', finger: 'right-pinky', hand: 'right', width: 3.5, isModifier: true },
  ],
];

export function getKeyboardRows(layout: KeyboardLayoutId): KeyDef[][] {
  return layout === 'azerty' ? AZERTY_ROWS : QWERTY_ROWS;
}

const DEAD_KEY_ACCENTS: Record<string, { base: string; dead: 'circumflex' | 'diaeresis' }> = {
  â: { base: 'a', dead: 'circumflex' },
  ê: { base: 'e', dead: 'circumflex' },
  î: { base: 'i', dead: 'circumflex' },
  ô: { base: 'o', dead: 'circumflex' },
  û: { base: 'u', dead: 'circumflex' },
  ä: { base: 'a', dead: 'diaeresis' },
  ë: { base: 'e', dead: 'diaeresis' },
  ï: { base: 'i', dead: 'diaeresis' },
  ö: { base: 'o', dead: 'diaeresis' },
  ü: { base: 'u', dead: 'diaeresis' },
};

function oppositeShiftFor(hand: HandSide): { keyId: string; finger: FingerId; label: string } {
  if (hand === 'right') {
    return { keyId: 'shift-left', finger: 'left-pinky', label: 'Maj G' };
  }
  return { keyId: 'shift-right', finger: 'right-pinky', label: 'Maj D' };
}

/**
 * Resolves any expected character into the exact virtual key(s) and finger(s) required
 * on the active layout (AZERTY or QWERTY).
 */
export function resolveKeyCombo(char: string, layout: KeyboardLayoutId): KeyComboGuide | null {
  if (!char) return null;

  if (char === ' ') {
    return {
      primaryKeyId: 'space',
      primaryFinger: 'thumb',
      modifierKeyIds: [],
      modifierFingers: [],
      hintText: 'Barre Espace (Pouce)',
    };
  }

  if (char === '\n') {
    return {
      primaryKeyId: 'enter',
      primaryFinger: 'right-pinky',
      modifierKeyIds: [],
      modifierFingers: [],
      hintText: 'Touche Entrée (Auriculaire droit)',
    };
  }

  const rows = getKeyboardRows(layout);
  const allKeys = rows.flat();

  // Check dead-key accented vowels on AZERTY (e.g. ê -> ^ + e)
  if (layout === 'azerty') {
    const lower = char.toLowerCase();
    const deadInfo = DEAD_KEY_ACCENTS[lower];
    if (deadInfo) {
      const baseKey = allKeys.find((k) => !k.isModifier && k.label.toLowerCase() === deadInfo.base);
      if (baseKey) {
        const isUpper = char !== lower;
        const shiftInfo = oppositeShiftFor(baseKey.hand);
        return {
          primaryKeyId: baseKey.id,
          primaryFinger: baseKey.finger,
          deadKeyId: 'az-caret',
          modifierKeyIds: deadInfo.dead === 'diaeresis' ? ['shift-left'] : isUpper ? [shiftInfo.keyId] : [],
          modifierFingers: deadInfo.dead === 'diaeresis' ? ['left-pinky'] : isUpper ? [shiftInfo.finger] : [],
          hintText:
            deadInfo.dead === 'diaeresis'
              ? `Maj G + ¨ puis ${baseKey.label}`
              : `^ puis ${isUpper ? `${shiftInfo.label} + ` : ''}${baseKey.label}`,
        };
      }
    }
  }

  // Direct lowercase or non-shifted symbol match
  for (const key of allKeys) {
    if (key.isModifier) continue;
    const isLetterKey = key.label.length === 1 && /[A-Z]/.test(key.label);
    const matchesDirect = isLetterKey
      ? char === key.label.toLowerCase()
      : key.label === char;
    if (matchesDirect) {
      const displayLabel = isLetterKey ? key.label.toLowerCase() : key.label;
      return {
        primaryKeyId: key.id,
        primaryFinger: key.finger,
        modifierKeyIds: [],
        modifierFingers: [],
        hintText: `${FINGER_LABELS[key.finger]} → « ${displayLabel} »`,
      };
    }
  }

  // Shift match (uppercase letters or shiftLabel symbols)
  for (const key of allKeys) {
    if (key.isModifier) continue;
    const isUppercaseLetter = key.label.length === 1 && key.label.toUpperCase() === char && key.label.toLowerCase() !== char;
    const isShiftSymbol = key.shiftLabel === char;
    if (isUppercaseLetter || isShiftSymbol) {
      const shiftInfo = oppositeShiftFor(key.hand);
      return {
        primaryKeyId: key.id,
        primaryFinger: key.finger,
        modifierKeyIds: [shiftInfo.keyId],
        modifierFingers: [shiftInfo.finger],
        hintText: `${shiftInfo.label} + ${key.label} (${FINGER_LABELS[key.finger]})`,
      };
    }
  }

  // AltGr match (AZERTY symbols like {, }, [, ], @, €, |, #, ~)
  for (const key of allKeys) {
    if (key.isModifier) continue;
    if (key.altGrLabel === char) {
      return {
        primaryKeyId: key.id,
        primaryFinger: key.finger,
        modifierKeyIds: ['alt-gr'],
        modifierFingers: ['thumb'],
        hintText: `AltGr + ${key.label} → « ${char} »`,
      };
    }
  }

  // Fallback for accented uppercase / characters not directly on QWERTY
  const normalizedBase = char.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (normalizedBase && normalizedBase !== char) {
    const baseCombo = resolveKeyCombo(normalizedBase, layout);
    if (baseCombo) {
      return {
        ...baseCombo,
        hintText: `Caractère accentué « ${char} »`,
      };
    }
  }

  return null;
}

/**
 * Matches a pressed browser KeyboardEvent or typed character to a virtual key id for press animation.
 */
export function findKeyIdForChar(char: string, layout: KeyboardLayoutId): string | null {
  const combo = resolveKeyCombo(char, layout);
  return combo?.primaryKeyId ?? null;
}
