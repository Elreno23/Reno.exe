import { CIRCUIT_PUZZLE } from './circuit';
import { PATTERN_PUZZLE } from './pattern';
import { ROUTE_PUZZLE } from './route';
import type { PuzzleInstance } from './types';

export type {
  CircuitPuzzleInstance,
  PatternPuzzleInstance,
  PuzzleInstance,
  RoutePuzzleInstance,
} from './types';
export { CIRCUIT_PUZZLE } from './circuit';
export { PATTERN_PUZZLE } from './pattern';
export { ROUTE_PUZZLE } from './route';

export const PUZZLE_INSTANCES: readonly PuzzleInstance[] = [
  CIRCUIT_PUZZLE,
  ROUTE_PUZZLE,
  PATTERN_PUZZLE,
];

const PUZZLES_BY_ID = new Map<string, PuzzleInstance>();

for (const instance of PUZZLE_INSTANCES) {
  if (instance.id.trim().length === 0) {
    throw new Error('Invalid puzzle registry: instance ids must be non-empty');
  }
  if (PUZZLES_BY_ID.has(instance.id)) {
    throw new Error(`Invalid puzzle registry: duplicate instance id "${instance.id}"`);
  }
  PUZZLES_BY_ID.set(instance.id, instance);
}

export const PUZZLE_IDS: readonly string[] = PUZZLE_INSTANCES.map(
  (instance) => instance.id,
);

export function getPuzzleInstance(puzzleId: string): PuzzleInstance | undefined {
  return PUZZLES_BY_ID.get(puzzleId);
}

export function hasPuzzleInstance(puzzleId: string): boolean {
  return PUZZLES_BY_ID.has(puzzleId);
}
