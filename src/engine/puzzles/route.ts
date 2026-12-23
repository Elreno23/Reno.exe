import type {
  PuzzleDefinition,
  RouteConfig,
  RouteMove,
  RouteState,
} from '@/types/puzzle';
import { assertValidGrid, createGridIndex } from './grid';

const SCOPE = 'route';

export function createRouteDefinition(
  config: RouteConfig,
): PuzzleDefinition<RouteState, RouteMove> {
  assertValidGrid(SCOPE, config.columns, config.cells);

  const cellById = new Map(config.cells.map((cell) => [cell.id, cell]));
  const sources = config.cells.filter((cell) => cell.kind === 'source');
  const exits = config.cells.filter((cell) => cell.kind === 'exit');

  if (sources.length !== 1) {
    throw new Error(`Invalid ${SCOPE} config: exactly one source is required`);
  }
  if (exits.length !== 1) {
    throw new Error(`Invalid ${SCOPE} config: exactly one exit is required`);
  }

  const source = sources[0];
  const exit = exits[0];
  if (!source || !exit) {
    throw new Error(`Invalid ${SCOPE} config: source and exit are required`);
  }

  const sourceId = source.id;
  const exitId = exit.id;
  const grid = createGridIndex(
    config.columns,
    config.cells.map((cell) => cell.id),
  );

  function computeFlow(openCellIds: readonly string[]): {
    flowCellIds: string[];
    triggeredTrapIds: string[];
  } {
    const open = new Set(openCellIds);
    const reached = new Set<string>([sourceId]);
    const trapped = new Set<string>();
    const queue: string[] = [sourceId];

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const currentId = queue[cursor];
      if (currentId === undefined) continue;

      for (const neighborId of grid.neighbors(currentId)) {
        if (reached.has(neighborId)) continue;
        const neighbor = cellById.get(neighborId);
        if (!neighbor) continue;

        if (neighbor.kind === 'relay') {
          if (!open.has(neighborId)) continue;
          reached.add(neighborId);
          queue.push(neighborId);
        } else if (neighbor.kind === 'exit') {
          reached.add(neighborId);
        } else if (neighbor.kind === 'trap') {
          reached.add(neighborId);
          trapped.add(neighborId);
        }
      }
    }

    const flowCellIds: string[] = [];
    const triggeredTrapIds: string[] = [];

    for (const cell of config.cells) {
      if (cell.kind === 'trap') {
        if (trapped.has(cell.id)) triggeredTrapIds.push(cell.id);
      } else if (reached.has(cell.id)) {
        flowCellIds.push(cell.id);
      }
    }

    return { flowCellIds, triggeredTrapIds };
  }

  function createState(openCellIds: string[]): RouteState {
    return { openCellIds, ...computeFlow(openCellIds) };
  }

  const initial: RouteState = createState([]);

  function isSolved(state: RouteState): boolean {
    return state.flowCellIds.includes(exitId) && state.triggeredTrapIds.length === 0;
  }

  function isFail(state: RouteState): boolean {
    return state.triggeredTrapIds.length > 0;
  }

  function applyMove(state: RouteState, move: RouteMove): RouteState {
    if (move.type === 'reset') return initial;
    if (isSolved(state)) return state;

    const cell = cellById.get(move.cellId);
    if (!cell || cell.kind !== 'relay') return state;

    const open = new Set(state.openCellIds);
    if (open.has(cell.id)) {
      open.delete(cell.id);
    } else {
      open.add(cell.id);
    }

    const openCellIds = config.cells
      .filter((candidate) => candidate.kind === 'relay' && open.has(candidate.id))
      .map((candidate) => candidate.id);

    return createState(openCellIds);
  }

  return { kind: 'route', initial, applyMove, isSolved, isFail };
}
