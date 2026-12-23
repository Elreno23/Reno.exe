import { describe, expect, it } from 'vitest';
import { CIRCUIT_PUZZLE, PATTERN_PUZZLE, ROUTE_PUZZLE } from '@/data/puzzles';
import {
  buildCircuitCells,
  buildPatternCells,
  buildRouteCells,
} from './puzzle-view-model';

function stateOf(cells: ReturnType<typeof buildCircuitCells>, id: string) {
  return cells.find((cell) => cell.id === id);
}

describe('puzzle view models', () => {
  it('maps circuit progress, blocked cells and errors to cell states', () => {
    const definition = CIRCUIT_PUZZLE.definition;
    const initial = buildCircuitCells(CIRCUIT_PUZZLE.config, definition.initial);

    expect(stateOf(initial, 'circuit-1-source')?.state).toBe('active');
    expect(stateOf(initial, 'circuit-1-a')?.state).toBe('idle');
    expect(stateOf(initial, 'circuit-1-cut')?.state).toBe('blocked');

    const moved = definition.applyMove(definition.initial, {
      type: 'extend',
      cellId: 'circuit-1-a',
    });
    const afterMove = buildCircuitCells(CIRCUIT_PUZZLE.config, moved);
    expect(stateOf(afterMove, 'circuit-1-source')?.state).toBe('connected');
    expect(stateOf(afterMove, 'circuit-1-a')?.state).toBe('active');

    const failed = definition.applyMove(definition.initial, {
      type: 'extend',
      cellId: 'circuit-1-cut',
    });
    const afterError = buildCircuitCells(CIRCUIT_PUZZLE.config, failed);
    expect(stateOf(afterError, 'circuit-1-cut')?.state).toBe('error');
    expect(stateOf(afterError, 'circuit-1-source')?.state).toBe('active');
  });

  it('maps route flow, open relays and triggered traps', () => {
    const definition = ROUTE_PUZZLE.definition;
    const initial = buildRouteCells(ROUTE_PUZZLE.config, definition.initial);

    expect(stateOf(initial, 'route-1-source')).toMatchObject({
      state: 'connected',
      interactive: false,
    });
    expect(stateOf(initial, 'route-1-exit')?.state).toBe('idle');
    expect(stateOf(initial, 'route-1-trap')).toMatchObject({
      state: 'blocked',
      interactive: false,
    });
    expect(stateOf(initial, 'route-1-a')).toMatchObject({
      state: 'idle',
      interactive: true,
      pressed: false,
    });

    let routeState = definition.applyMove(definition.initial, {
      type: 'toggle',
      cellId: 'route-1-c',
    });
    routeState = definition.applyMove(routeState, {
      type: 'toggle',
      cellId: 'route-1-d',
    });
    const failed = buildRouteCells(ROUTE_PUZZLE.config, routeState);
    expect(stateOf(failed, 'route-1-c')).toMatchObject({
      state: 'connected',
      pressed: true,
    });
    expect(stateOf(failed, 'route-1-trap')).toMatchObject({
      state: 'error',
      interactive: false,
    });
  });

  it('maps pattern progress, expected cell and locked cells', () => {
    const definition = PATTERN_PUZZLE.definition;
    const initial = buildPatternCells(PATTERN_PUZZLE.config, definition.initial);

    expect(stateOf(initial, 'pattern-1-a')).toMatchObject({
      state: 'active',
      interactive: true,
    });
    expect(stateOf(initial, 'pattern-1-c')).toMatchObject({
      state: 'blocked',
      interactive: false,
    });
    expect(stateOf(initial, 'pattern-1-d')?.state).toBe('idle');

    const progressed = definition.applyMove(definition.initial, {
      type: 'activate',
      cellId: 'pattern-1-a',
    });
    const afterMove = buildPatternCells(PATTERN_PUZZLE.config, progressed);
    expect(stateOf(afterMove, 'pattern-1-a')?.state).toBe('connected');
    expect(stateOf(afterMove, 'pattern-1-b')?.state).toBe('active');

    const failed = definition.applyMove(definition.initial, {
      type: 'activate',
      cellId: 'pattern-1-d',
    });
    const afterError = buildPatternCells(PATTERN_PUZZLE.config, failed);
    expect(stateOf(afterError, 'pattern-1-d')?.state).toBe('error');
    expect(stateOf(afterError, 'pattern-1-a')?.state).toBe('active');
  });
});
