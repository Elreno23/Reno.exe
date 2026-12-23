import { describe, expect, it } from 'vitest';
import type { RouteConfig } from '@/types/puzzle';
import { createRouteDefinition } from './route';

const config: RouteConfig = {
  columns: 3,
  cells: [
    { id: 's', kind: 'source' },
    { id: 'a', kind: 'relay' },
    { id: 'b', kind: 'relay' },
    { id: 'u', kind: 'relay' },
    { id: 'c', kind: 'relay' },
    { id: 'e', kind: 'exit' },
    { id: 't', kind: 'trap' },
    { id: 'd', kind: 'relay' },
    { id: 'y', kind: 'relay' },
  ],
};

describe('createRouteDefinition', () => {
  it('exposes the route kind and an initial flow limited to the source', () => {
    const definition = createRouteDefinition(config);

    expect(definition.kind).toBe('route');
    expect(definition.initial).toEqual({
      openCellIds: [],
      flowCellIds: ['s'],
      triggeredTrapIds: [],
    });
    expect(definition.isSolved(definition.initial)).toBe(false);
    expect(definition.isFail(definition.initial)).toBe(false);
  });

  it('recomputes the flow on every toggle and solves when the exit is reached safely', () => {
    const definition = createRouteDefinition(config);

    const openA = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'a' });
    expect(openA.openCellIds).toEqual(['a']);
    expect(openA.flowCellIds).toEqual(['s', 'a']);
    expect(definition.isSolved(openA)).toBe(false);

    const openB = definition.applyMove(openA, { type: 'toggle', cellId: 'b' });
    expect(openB.openCellIds).toEqual(['a', 'b']);
    expect(openB.flowCellIds).toEqual(['s', 'a', 'b', 'e']);
    expect(openB.triggeredTrapIds).toEqual([]);
    expect(definition.isSolved(openB)).toBe(true);
    expect(definition.isFail(openB)).toBe(false);
  });

  it('fails only while a trap receives flow and recovers when it is cut off', () => {
    const definition = createRouteDefinition(config);

    const openA = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'a' });
    const trapFeed = definition.applyMove(openA, { type: 'toggle', cellId: 'u' });

    expect(trapFeed.flowCellIds).toEqual(['s', 'a', 'u']);
    expect(trapFeed.triggeredTrapIds).toEqual(['t']);
    expect(definition.isFail(trapFeed)).toBe(true);
    expect(definition.isSolved(trapFeed)).toBe(false);

    const cutOff = definition.applyMove(trapFeed, { type: 'toggle', cellId: 'u' });
    expect(cutOff.flowCellIds).toEqual(['s', 'a']);
    expect(cutOff.triggeredTrapIds).toEqual([]);
    expect(definition.isFail(cutOff)).toBe(false);
  });

  it('removes a closed relay and any downstream relays that become disconnected from the flow', () => {
    const definition = createRouteDefinition(config);

    const openU = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'u' });
    const openC = definition.applyMove(openU, { type: 'toggle', cellId: 'c' });
    expect(openC.flowCellIds).toEqual(['s', 'u', 'c', 'e']);
    expect(openC.triggeredTrapIds).toEqual(['t']);

    const closedU = definition.applyMove(openC, { type: 'toggle', cellId: 'u' });
    expect(closedU.openCellIds).toEqual(['c']);
    expect(closedU.flowCellIds).toEqual(['s']);
    expect(closedU.triggeredTrapIds).toEqual([]);
    expect(definition.isFail(closedU)).toBe(false);
    expect(definition.isSolved(closedU)).toBe(false);
  });

  it('ignores toggles on non-relay or nonexistent cells', () => {
    const definition = createRouteDefinition(config);
    const openA = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'a' });

    expect(definition.applyMove(openA, { type: 'toggle', cellId: 's' })).toBe(openA);
    expect(definition.applyMove(openA, { type: 'toggle', cellId: 'e' })).toBe(openA);
    expect(definition.applyMove(openA, { type: 'toggle', cellId: 't' })).toBe(openA);
    expect(definition.applyMove(openA, { type: 'toggle', cellId: 'ghost' })).toBe(openA);
  });

  it('freezes a solved puzzle except for reset', () => {
    const definition = createRouteDefinition(config);
    const openA = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'a' });
    const solved = definition.applyMove(openA, { type: 'toggle', cellId: 'b' });

    expect(definition.isSolved(solved)).toBe(true);
    expect(definition.applyMove(solved, { type: 'toggle', cellId: 'c' })).toBe(solved);
    expect(definition.applyMove(solved, { type: 'reset' })).toEqual(definition.initial);
  });

  it('resets to the initial state from a failing state', () => {
    const definition = createRouteDefinition(config);
    const failing = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'u' });

    expect(definition.isFail(failing)).toBe(true);
    expect(definition.applyMove(failing, { type: 'reset' })).toEqual(definition.initial);
  });

  it('does not mutate previous states', () => {
    const definition = createRouteDefinition(config);
    const first = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'a' });
    const snapshot = structuredClone(first);

    definition.applyMove(first, { type: 'toggle', cellId: 'b' });
    definition.applyMove(first, { type: 'toggle', cellId: 'u' });
    definition.applyMove(first, { type: 'reset' });

    expect(first).toEqual(snapshot);
  });

  it('works without traps in the config', () => {
    const definition = createRouteDefinition({
      columns: 3,
      cells: [
        { id: 's', kind: 'source' },
        { id: 'a', kind: 'relay' },
        { id: 'e', kind: 'exit' },
      ],
    });

    const openA = definition.applyMove(definition.initial, { type: 'toggle', cellId: 'a' });
    expect(openA.flowCellIds).toEqual(['s', 'a', 'e']);
    expect(definition.isSolved(openA)).toBe(true);
  });

  describe('config validation', () => {
    it('rejects duplicate cell ids', () => {
      expect(() =>
        createRouteDefinition({
          columns: 2,
          cells: [
            { id: 's', kind: 'source' },
            { id: 's', kind: 'exit' },
          ],
        }),
      ).toThrow(/duplicate cell id "s"/);
    });

    it('rejects invalid columns or non-rectangular grids', () => {
      expect(() =>
        createRouteDefinition({
          columns: 0,
          cells: [{ id: 's', kind: 'source' }],
        }),
      ).toThrow(/columns/);

      expect(() =>
        createRouteDefinition({
          columns: 2,
          cells: [
            { id: 's', kind: 'source' },
            { id: 'e', kind: 'exit' },
            { id: 'a', kind: 'relay' },
          ],
        }),
      ).toThrow(/multiple of columns/);
    });

    it('requires exactly one source and one exit', () => {
      expect(() =>
        createRouteDefinition({
          columns: 1,
          cells: [{ id: 'a', kind: 'relay' }],
        }),
      ).toThrow(/one source/);

      expect(() =>
        createRouteDefinition({
          columns: 1,
          cells: [{ id: 's', kind: 'source' }],
        }),
      ).toThrow(/one exit/);

      expect(() =>
        createRouteDefinition({
          columns: 2,
          cells: [
            { id: 'e', kind: 'exit' },
            { id: 'e2', kind: 'exit' },
          ],
        }),
      ).toThrow(/one source/);
    });
  });
});
