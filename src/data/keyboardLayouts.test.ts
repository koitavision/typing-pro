import { describe, expect, it } from 'vitest';
import { CURRICULUM_EXERCISES, resolveExerciseText } from './curriculum';
import { resolveKeyCombo } from './keyboardLayouts';

describe('keyboardLayouts', () => {
  it('resolves home row keys accurately on AZERTY and QWERTY', () => {
    const azF = resolveKeyCombo('f', 'azerty');
    expect(azF?.primaryKeyId).toBe('az-f');
    expect(azF?.primaryFinger).toBe('left-index');
    expect(azF?.modifierKeyIds).toEqual([]);

    const azQ = resolveKeyCombo('q', 'azerty');
    expect(azQ?.primaryKeyId).toBe('az-q');
    expect(azQ?.primaryFinger).toBe('left-pinky');

    const qwA = resolveKeyCombo('a', 'qwerty');
    expect(qwA?.primaryKeyId).toBe('qw-a');
    expect(qwA?.primaryFinger).toBe('left-pinky');
  });

  it('uses opposite hand Shift for uppercase letters', () => {
    // 'A' on AZERTY is left hand -> should highlight shift-right
    const upperLeft = resolveKeyCombo('A', 'azerty');
    expect(upperLeft?.primaryKeyId).toBe('az-a');
    expect(upperLeft?.modifierKeyIds).toEqual(['shift-right']);

    // 'M' on AZERTY is right hand -> should highlight shift-left
    const upperRight = resolveKeyCombo('M', 'azerty');
    expect(upperRight?.primaryKeyId).toBe('az-m');
    expect(upperRight?.modifierKeyIds).toEqual(['shift-left']);
  });

  it('resolves accented dead-key and AltGr combinations on AZERTY', () => {
    const circumflexE = resolveKeyCombo('ê', 'azerty');
    expect(circumflexE?.deadKeyId).toBe('az-caret');
    expect(circumflexE?.primaryKeyId).toBe('az-e');

    const braceOpen = resolveKeyCombo('{', 'azerty');
    expect(braceOpen?.primaryKeyId).toBe('az-4');
    expect(braceOpen?.modifierKeyIds).toEqual(['alt-gr']);
  });
});

describe('curriculum A-Z coverage', () => {
  it('covers all 26 letters A-Z across curriculum exercises for both layouts', () => {
    for (const layout of ['azerty', 'qwerty'] as const) {
      const combined = CURRICULUM_EXERCISES.map((ex) =>
        resolveExerciseText(ex, layout).toLowerCase()
      ).join(' ');

      for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
        expect(combined).toContain(letter);
      }
    }
  });
});
