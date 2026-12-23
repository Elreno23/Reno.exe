import type {
  CircuitConfig,
  CircuitState,
  PatternConfig,
  PatternState,
  RouteConfig,
  RouteState,
} from '@/types/puzzle';
import type { PuzzleCellState, PuzzleCellViewModel } from '@/types/ui';

export function buildCircuitCells(
  config: CircuitConfig,
  state: CircuitState,
): PuzzleCellViewModel[] {
  const headId = state.path[state.path.length - 1];

  return config.cells.map((cell) => {
    let cellState: PuzzleCellState = 'idle';

    if (state.errorCellId === cell.id) {
      cellState = 'error';
    } else if (cell.kind === 'blocked') {
      cellState = 'blocked';
    } else if (state.path.includes(cell.id)) {
      cellState =
        cell.id === headId && cell.kind !== 'target' ? 'active' : 'connected';
    }

    return {
      id: cell.id,
      label: cell.label,
      state: cellState,
      interactive: true,
    };
  });
}

export function buildRouteCells(
  config: RouteConfig,
  state: RouteState,
): PuzzleCellViewModel[] {
  return config.cells.map((cell) => {
    let cellState: PuzzleCellState = 'idle';
    const interactive = cell.kind === 'relay';
    const pressed = interactive && state.openCellIds.includes(cell.id);

    if (cell.kind === 'trap') {
      cellState = state.triggeredTrapIds.includes(cell.id) ? 'error' : 'blocked';
    } else if (cell.kind === 'blocked') {
      cellState = 'blocked';
    } else if (cell.kind === 'source') {
      cellState = 'connected';
    } else if (cell.kind === 'exit') {
      cellState = state.flowCellIds.includes(cell.id) ? 'connected' : 'idle';
    } else if (state.flowCellIds.includes(cell.id)) {
      cellState = 'connected';
    } else if (pressed) {
      cellState = 'active';
    }

    return {
      id: cell.id,
      label: cell.label,
      state: cellState,
      interactive,
      pressed,
    };
  });
}

export function buildPatternCells(
  config: PatternConfig,
  state: PatternState,
): PuzzleCellViewModel[] {
  return config.cells.map((cell) => {
    let cellState: PuzzleCellState = 'idle';

    if (state.errorCellId === cell.id) {
      cellState = 'error';
    } else if (cell.locked) {
      cellState = 'blocked';
    } else {
      const patternIndex = config.pattern.indexOf(cell.id);
      if (patternIndex >= 0 && patternIndex < state.progress) {
        cellState = 'connected';
      } else if (patternIndex === state.progress) {
        cellState = 'active';
      }
    }

    return {
      id: cell.id,
      label: cell.label,
      state: cellState,
      interactive: !cell.locked,
    };
  });
}
