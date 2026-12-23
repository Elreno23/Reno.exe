import type {
  PatternConfig,
  PatternMove,
  PatternState,
  PuzzleDefinition,
} from '@/types/puzzle';
import { assertValidGrid } from './grid';

const SCOPE = 'pattern';

export function createPatternDefinition(
  config: PatternConfig,
): PuzzleDefinition<PatternState, PatternMove> {
  assertValidGrid(SCOPE, config.columns, config.cells);

  if (config.pattern.length === 0) {
    throw new Error(`Invalid ${SCOPE} config: pattern must contain at least one cell`);
  }

  const cellById = new Map(config.cells.map((cell) => [cell.id, cell]));
  const seen = new Set<string>();

  for (const id of config.pattern) {
    const cell = cellById.get(id);
    if (!cell) {
      throw new Error(`Invalid ${SCOPE} config: pattern references unknown cell "${id}"`);
    }
    if (seen.has(id)) {
      throw new Error(`Invalid ${SCOPE} config: pattern contains duplicate cell "${id}"`);
    }
    seen.add(id);
    if (cell.locked) {
      throw new Error(`Invalid ${SCOPE} config: pattern includes locked cell "${id}"`);
    }
  }

  const pattern = [...config.pattern];
  const initial: PatternState = { progress: 0, errorCellId: null };

  function isSolved(state: PatternState): boolean {
    return state.progress === pattern.length;
  }

  function isFail(state: PatternState): boolean {
    return state.errorCellId !== null;
  }

  function applyMove(state: PatternState, move: PatternMove): PatternState {
    if (move.type === 'reset') return initial;
    if (isSolved(state)) return state;

    const expected = pattern[state.progress];
    if (move.cellId === expected) {
      return { progress: state.progress + 1, errorCellId: null };
    }

    return { ...state, errorCellId: move.cellId };
  }

  return { kind: 'pattern', initial, applyMove, isSolved, isFail };
}
