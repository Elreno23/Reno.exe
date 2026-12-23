import { describe, expect, it } from 'vitest';
import type { CircuitConfig } from '@/types/puzzle';
import { createCircuitDefinition } from './circuit';

const config: CircuitConfig = {
  columns: 3,
  cells: [
    { id: 's', kind: 'source' },
    { id: 'a', kind: 'relay' },
    { id: 'b', kind: 'relay' },
    { id: 'x', kind: 'blocked' },
    { id: 'c', kind: 'relay' },
    { id: 't', kind: 'target' },
  ],
};

function solve(definition: ReturnType<typeof createCircuitDefinition>) {
  let state = definition.initial;
  state = definition.applyMove(state, { type: 'extend', cellId: 'a' });
  state = definition.applyMove(state, { type: 'extend', cellId: 'c' });
  state = definition.applyMove(state, { type: 'extend', cellId: 't' });
  return state;
}

describe('createCircuitDefinition', () => {
  it('exposes the circuit kind and a source-only initial state', () => {
    const definition = createCircuitDefinition(config);

    expect(definition.kind).toBe('circuit');
    expect(definition.initial).toEqual({ path: ['s'], errorCellId: null });
    expect(definition.isSolved(definition.initial)).toBe(false);
    expect(definition.isFail(definition.initial)).toBe(false);
  });

  it('extends the path through adjacent relays until reaching the target', () => {
    const definition = createCircuitDefinition(config);

    const first = definition.applyMove(definition.initial, { type: 'extend', cellId: 'a' });
    expect(first).toEqual({ path: ['s', 'a'], errorCellId: null });

    const second = definition.applyMove(first, { type: 'extend', cellId: 'c' });
    expect(second).toEqual({ path: ['s', 'a', 'c'], errorCellId: null });
    expect(definition.isSolved(second)).toBe(false);

    const third = definition.applyMove(second, { type: 'extend', cellId: 't' });
    expect(third).toEqual({ path: ['s', 'a', 'c', 't'], errorCellId: null });
    expect(definition.isSolved(third)).toBe(true);
    expect(definition.isFail(third)).toBe(false);
  });

  it('treats nonexistent and already linked cells as no-ops', () => {
    const definition = createCircuitDefinition(config);
    const step = definition.applyMove(definition.initial, { type: 'extend', cellId: 'a' });

    expect(definition.applyMove(step, { type: 'extend', cellId: 'ghost' })).toBe(step);
    expect(definition.applyMove(step, { type: 'extend', cellId: 's' })).toBe(step);
    expect(definition.applyMove(step, { type: 'extend', cellId: 'a' })).toBe(step);
  });

  it('preserves a previous error when an invalid input is a no-op', () => {
    const definition = createCircuitDefinition(config);
    const failed = definition.applyMove(definition.initial, { type: 'extend', cellId: 'x' });

    expect(definition.isFail(failed)).toBe(true);
    expect(definition.applyMove(failed, { type: 'extend', cellId: 'ghost' })).toBe(failed);
  });

  it('flags blocked or non-adjacent cells as errors without touching the path', () => {
    const definition = createCircuitDefinition(config);

    const blocked = definition.applyMove(definition.initial, { type: 'extend', cellId: 'x' });
    expect(blocked).toEqual({ path: ['s'], errorCellId: 'x' });
    expect(definition.isFail(blocked)).toBe(true);
    expect(definition.isSolved(blocked)).toBe(false);

    const distant = definition.applyMove(definition.initial, { type: 'extend', cellId: 't' });
    expect(distant).toEqual({ path: ['s'], errorCellId: 't' });
    expect(definition.isFail(distant)).toBe(true);
  });

  it('clears the error on the next valid step', () => {
    const definition = createCircuitDefinition(config);
    const failed = definition.applyMove(definition.initial, { type: 'extend', cellId: 'x' });

    const recovered = definition.applyMove(failed, { type: 'extend', cellId: 'a' });
    expect(recovered).toEqual({ path: ['s', 'a'], errorCellId: null });
    expect(definition.isFail(recovered)).toBe(false);
  });

  it('does not mutate previous states', () => {
    const definition = createCircuitDefinition(config);
    const first = definition.applyMove(definition.initial, { type: 'extend', cellId: 'a' });
    const snapshot = structuredClone(first);

    definition.applyMove(first, { type: 'extend', cellId: 'c' });
    definition.applyMove(first, { type: 'extend', cellId: 'x' });
    definition.applyMove(first, { type: 'backtrack' });
    definition.applyMove(first, { type: 'reset' });

    expect(first).toEqual(snapshot);
  });

  it('backtracks down to the source, clears errors and ignores backtrack at the source', () => {
    const definition = createCircuitDefinition(config);
    const step = definition.applyMove(definition.initial, { type: 'extend', cellId: 'a' });

    expect(definition.applyMove(step, { type: 'backtrack' })).toEqual({
      path: ['s'],
      errorCellId: null,
    });
    expect(definition.applyMove(definition.initial, { type: 'backtrack' })).toBe(
      definition.initial,
    );

    const failed = definition.applyMove(definition.initial, { type: 'extend', cellId: 'x' });
    expect(definition.applyMove(failed, { type: 'backtrack' })).toEqual({
      path: ['s'],
      errorCellId: null,
    });
  });

  it('freezes a solved puzzle except for reset', () => {
    const definition = createCircuitDefinition(config);
    const solved = solve(definition);

    expect(definition.isSolved(solved)).toBe(true);
    expect(definition.applyMove(solved, { type: 'extend', cellId: 'b' })).toBe(solved);
    expect(definition.applyMove(solved, { type: 'backtrack' })).toBe(solved);
    expect(definition.applyMove(solved, { type: 'reset' })).toEqual(definition.initial);
  });

  it('resets to the initial state from an error state', () => {
    const definition = createCircuitDefinition(config);
    const failed = definition.applyMove(definition.initial, { type: 'extend', cellId: 'x' });

    expect(definition.applyMove(failed, { type: 'reset' })).toEqual(definition.initial);
  });

  describe('config validation', () => {
    it('rejects duplicate cell ids', () => {
      expect(() =>
        createCircuitDefinition({
          columns: 2,
          cells: [
            { id: 's', kind: 'source' },
            { id: 's', kind: 'target' },
          ],
        }),
      ).toThrow(/duplicate cell id "s"/);
    });

    it('rejects invalid columns or non-rectangular grids', () => {
      expect(() =>
        createCircuitDefinition({
          columns: 0,
          cells: [{ id: 's', kind: 'source' }],
        }),
      ).toThrow(/columns/);

      expect(() =>
        createCircuitDefinition({
          columns: 2,
          cells: [
            { id: 's', kind: 'source' },
            { id: 'a', kind: 'relay' },
            { id: 't', kind: 'target' },
          ],
        }),
      ).toThrow(/multiple of columns/);
    });

    it('requires exactly one source and one target', () => {
      expect(() =>
        createCircuitDefinition({
          columns: 1,
          cells: [{ id: 'a', kind: 'relay' }],
        }),
      ).toThrow(/one source/);

      expect(() =>
        createCircuitDefinition({
          columns: 2,
          cells: [
            { id: 's', kind: 'source' },
            { id: 's2', kind: 'source' },
          ],
        }),
      ).toThrow(/one source/);

      expect(() =>
        createCircuitDefinition({
          columns: 1,
          cells: [{ id: 's', kind: 'source' }],
        }),
      ).toThrow(/one target/);
    });
  });
});
