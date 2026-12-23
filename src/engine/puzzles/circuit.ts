import type {
  CircuitConfig,
  CircuitMove,
  CircuitState,
  PuzzleDefinition,
} from '@/types/puzzle';
import { assertValidGrid, createGridIndex } from './grid';

const SCOPE = 'circuit';

export function createCircuitDefinition(
  config: CircuitConfig,
): PuzzleDefinition<CircuitState, CircuitMove> {
  assertValidGrid(SCOPE, config.columns, config.cells);

  const cellById = new Map(config.cells.map((cell) => [cell.id, cell]));
  const sources = config.cells.filter((cell) => cell.kind === 'source');
  const targets = config.cells.filter((cell) => cell.kind === 'target');

  if (sources.length !== 1) {
    throw new Error(`Invalid ${SCOPE} config: exactly one source is required`);
  }
  if (targets.length !== 1) {
    throw new Error(`Invalid ${SCOPE} config: exactly one target is required`);
  }

  const source = sources[0];
  const target = targets[0];
  if (!source || !target) {
    throw new Error(`Invalid ${SCOPE} config: source and target are required`);
  }

  const sourceId = source.id;
  const targetId = target.id;
  const grid = createGridIndex(
    config.columns,
    config.cells.map((cell) => cell.id),
  );

  const initial: CircuitState = { path: [sourceId], errorCellId: null };

  function isSolved(state: CircuitState): boolean {
    return state.path.includes(targetId);
  }

  function isFail(state: CircuitState): boolean {
    return state.errorCellId !== null;
  }

  function applyMove(state: CircuitState, move: CircuitMove): CircuitState {
    if (move.type === 'reset') return initial;
    if (isSolved(state)) return state;

    if (move.type === 'backtrack') {
      if (state.path.length <= 1) {
        return state.errorCellId === null ? state : { ...state, errorCellId: null };
      }
      return { path: state.path.slice(0, -1), errorCellId: null };
    }

    const cell = cellById.get(move.cellId);
    if (!cell) return state;
    if (state.path.includes(cell.id)) return state;

    const headId = state.path[state.path.length - 1];
    const adjacent = headId !== undefined && grid.neighbors(headId).includes(cell.id);

    if (cell.kind === 'blocked' || !adjacent) {
      return { ...state, errorCellId: cell.id };
    }

    return { path: [...state.path, cell.id], errorCellId: null };
  }

  return { kind: 'circuit', initial, applyMove, isSolved, isFail };
}
