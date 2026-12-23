import { describe, expect, it } from 'vitest';
import type { LocalizedText } from '@/types/content';
import {
  CIRCUIT_PUZZLE,
  PATTERN_PUZZLE,
  PUZZLE_IDS,
  PUZZLE_INSTANCES,
  ROUTE_PUZZLE,
  getPuzzleInstance,
  hasPuzzleInstance,
} from './index';

function expectLocalizedLabels(cells: readonly { label?: LocalizedText }[]): void {
  for (const cell of cells) {
    expect(cell.label?.es.trim()).toBeTruthy();
    expect(cell.label?.en.trim()).toBeTruthy();
  }
}

describe('puzzle registry', () => {
  it('registers one instance per mechanic with unique ids', () => {
    expect(PUZZLE_INSTANCES).toEqual([CIRCUIT_PUZZLE, ROUTE_PUZZLE, PATTERN_PUZZLE]);
    expect(PUZZLE_IDS).toEqual(['circuit-1', 'route-1', 'pattern-1']);
    expect(new Set(PUZZLE_IDS).size).toBe(PUZZLE_IDS.length);
    expect(getPuzzleInstance('circuit-1')).toBe(CIRCUIT_PUZZLE);
    expect(getPuzzleInstance('route-1')).toBe(ROUTE_PUZZLE);
    expect(getPuzzleInstance('pattern-1')).toBe(PATTERN_PUZZLE);
    expect(getPuzzleInstance('missing')).toBeUndefined();
    expect(hasPuzzleInstance('circuit-1')).toBe(true);
    expect(hasPuzzleInstance('missing')).toBe(false);
  });

  it('provides bilingual labels for every board cell', () => {
    expectLocalizedLabels(CIRCUIT_PUZZLE.config.cells);
    expectLocalizedLabels(ROUTE_PUZZLE.config.cells);
    expectLocalizedLabels(PATTERN_PUZZLE.config.cells);
  });

  it('has solvable circuit, route and pattern instances', () => {
    const circuit = CIRCUIT_PUZZLE.definition;
    let circuitState = circuit.initial;
    for (const cellId of ['circuit-1-a', 'circuit-1-b', 'circuit-1-d']) {
      circuitState = circuit.applyMove(circuitState, { type: 'extend', cellId });
      expect(circuit.isSolved(circuitState)).toBe(false);
    }
    circuitState = circuit.applyMove(circuitState, {
      type: 'extend',
      cellId: 'circuit-1-target',
    });
    expect(circuit.isSolved(circuitState)).toBe(true);

    const failedCircuit = circuit.applyMove(circuit.initial, {
      type: 'extend',
      cellId: 'circuit-1-cut',
    });
    expect(circuit.isFail(failedCircuit)).toBe(true);
    expect(failedCircuit.path).toEqual(circuit.initial.path);

    const route = ROUTE_PUZZLE.definition;
    let routeState = route.applyMove(route.initial, {
      type: 'toggle',
      cellId: 'route-1-a',
    });
    expect(route.isSolved(routeState)).toBe(false);
    routeState = route.applyMove(routeState, { type: 'toggle', cellId: 'route-1-b' });
    expect(route.isSolved(routeState)).toBe(true);

    const failedRoute = route.applyMove(
      route.applyMove(route.initial, { type: 'toggle', cellId: 'route-1-c' }),
      { type: 'toggle', cellId: 'route-1-d' },
    );
    expect(route.isFail(failedRoute)).toBe(true);
    expect(route.isSolved(failedRoute)).toBe(false);

    const pattern = PATTERN_PUZZLE.definition;
    let patternState = pattern.initial;
    for (const cellId of [
      'pattern-1-a',
      'pattern-1-b',
      'pattern-1-e',
      'pattern-1-h',
    ]) {
      patternState = pattern.applyMove(patternState, { type: 'activate', cellId });
      expect(pattern.isSolved(patternState)).toBe(false);
    }
    patternState = pattern.applyMove(patternState, {
      type: 'activate',
      cellId: 'pattern-1-i',
    });
    expect(pattern.isSolved(patternState)).toBe(true);

    const failedPattern = pattern.applyMove(pattern.initial, {
      type: 'activate',
      cellId: 'pattern-1-d',
    });
    expect(pattern.isFail(failedPattern)).toBe(true);
    expect(failedPattern.progress).toBe(0);
  });
});
