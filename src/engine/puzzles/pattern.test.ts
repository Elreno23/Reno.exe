import { describe, expect, it } from 'vitest';
import type { PatternConfig } from '@/types/puzzle';
import { createPatternDefinition } from './pattern';

const config: PatternConfig = {
  columns: 3,
  cells: [
    { id: 'a' },
    { id: 'b' },
    { id: 'c' },
    { id: 'd', locked: true },
    { id: 'e' },
    { id: 'f' },
  ],
  pattern: ['b', 'e', 'a'],
};

function solve(definition: ReturnType<typeof createPatternDefinition>) {
  let state = definition.initial;
  state = definition.applyMove(state, { type: 'activate', cellId: 'b' });
  state = definition.applyMove(state, { type: 'activate', cellId: 'e' });
  state = definition.applyMove(state, { type: 'activate', cellId: 'a' });
  return state;
}

describe('createPatternDefinition', () => {
  it('exposes the pattern kind and a zero-progress initial state', () => {
    const definition = createPatternDefinition(config);

    expect(definition.kind).toBe('pattern');
    expect(definition.initial).toEqual({ progress: 0, errorCellId: null });
    expect(definition.isSolved(definition.initial)).toBe(false);
    expect(definition.isFail(definition.initial)).toBe(false);
  });

  it('advances through the pattern sequence until it is solved', () => {
    const definition = createPatternDefinition(config);

    const first = definition.applyMove(definition.initial, { type: 'activate', cellId: 'b' });
    expect(first).toEqual({ progress: 1, errorCellId: null });

    const second = definition.applyMove(first, { type: 'activate', cellId: 'e' });
    expect(second).toEqual({ progress: 2, errorCellId: null });
    expect(definition.isSolved(second)).toBe(false);

    const third = definition.applyMove(second, { type: 'activate', cellId: 'a' });
    expect(third).toEqual({ progress: 3, errorCellId: null });
    expect(definition.isSolved(third)).toBe(true);
    expect(definition.isFail(third)).toBe(false);
  });

  it('flags wrong, locked or repeated cells as errors without advancing', () => {
    const definition = createPatternDefinition(config);

    const wrong = definition.applyMove(definition.initial, { type: 'activate', cellId: 'c' });
    expect(wrong).toEqual({ progress: 0, errorCellId: 'c' });
    expect(definition.isFail(wrong)).toBe(true);

    const locked = definition.applyMove(definition.initial, { type: 'activate', cellId: 'd' });
    expect(locked).toEqual({ progress: 0, errorCellId: 'd' });
    expect(definition.isFail(locked)).toBe(true);

    const first = definition.applyMove(definition.initial, { type: 'activate', cellId: 'b' });
    const repeated = definition.applyMove(first, { type: 'activate', cellId: 'b' });
    expect(repeated).toEqual({ progress: 1, errorCellId: 'b' });
    expect(definition.isFail(repeated)).toBe(true);
  });

  it('clears the error on the next correct activation', () => {
    const definition = createPatternDefinition(config);
    const wrong = definition.applyMove(definition.initial, { type: 'activate', cellId: 'c' });

    const recovered = definition.applyMove(wrong, { type: 'activate', cellId: 'b' });
    expect(recovered).toEqual({ progress: 1, errorCellId: null });
    expect(definition.isFail(recovered)).toBe(false);
  });

  it('freezes a solved puzzle except for reset', () => {
    const definition = createPatternDefinition(config);
    const solved = solve(definition);

    expect(definition.isSolved(solved)).toBe(true);
    expect(definition.applyMove(solved, { type: 'activate', cellId: 'f' })).toBe(solved);
    expect(definition.applyMove(solved, { type: 'reset' })).toEqual(definition.initial);
  });

  it('resets to the initial state from an error state', () => {
    const definition = createPatternDefinition(config);
    const wrong = definition.applyMove(definition.initial, { type: 'activate', cellId: 'c' });

    expect(definition.applyMove(wrong, { type: 'reset' })).toEqual(definition.initial);
  });

  it('does not mutate previous states', () => {
    const definition = createPatternDefinition(config);
    const first = definition.applyMove(definition.initial, { type: 'activate', cellId: 'b' });
    const snapshot = structuredClone(first);

    definition.applyMove(first, { type: 'activate', cellId: 'e' });
    definition.applyMove(first, { type: 'activate', cellId: 'c' });
    definition.applyMove(first, { type: 'reset' });

    expect(first).toEqual(snapshot);
  });

  describe('config validation', () => {
    it('rejects duplicate or invalid grid cells', () => {
      expect(() =>
        createPatternDefinition({
          columns: 2,
          cells: [{ id: 'a' }, { id: 'a' }],
          pattern: ['a'],
        }),
      ).toThrow(/duplicate cell id "a"/);

      expect(() =>
        createPatternDefinition({
          columns: 0,
          cells: [{ id: 'a' }],
          pattern: ['a'],
        }),
      ).toThrow(/columns/);

      expect(() =>
        createPatternDefinition({
          columns: 2,
          cells: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
          pattern: ['a'],
        }),
      ).toThrow(/multiple of columns/);
    });

    it('rejects empty patterns', () => {
      expect(() =>
        createPatternDefinition({
          columns: 1,
          cells: [{ id: 'a' }],
          pattern: [],
        }),
      ).toThrow(/at least one cell/);
    });

    it('rejects unknown and duplicated pattern references', () => {
      expect(() =>
        createPatternDefinition({
          columns: 1,
          cells: [{ id: 'a' }],
          pattern: ['z'],
        }),
      ).toThrow(/unknown cell "z"/);

      expect(() =>
        createPatternDefinition({
          columns: 2,
          cells: [{ id: 'a' }, { id: 'b' }],
          pattern: ['a', 'a'],
        }),
      ).toThrow(/duplicate cell "a"/);
    });

    it('rejects patterns that include locked cells', () => {
      expect(() =>
        createPatternDefinition({
          columns: 2,
          cells: [{ id: 'a', locked: true }, { id: 'b' }],
          pattern: ['b', 'a'],
        }),
      ).toThrow(/locked cell "a"/);
    });
  });
});
