import type { LocalizedText } from './content';

export type PuzzleKind = 'circuit' | 'route' | 'pattern';

export type PuzzleDefinition<TState, TMove> = {
  kind: PuzzleKind;
  initial: TState;
  applyMove(state: TState, move: TMove): TState;
  isSolved(state: TState): boolean;
  isFail(state: TState): boolean;
};

export type CircuitCellKind = 'source' | 'relay' | 'target' | 'blocked';

export type CircuitCellConfig = {
  id: string;
  kind: CircuitCellKind;
  label?: LocalizedText;
};

export type CircuitConfig = {
  columns: number;
  cells: CircuitCellConfig[];
};

export type CircuitState = {
  path: string[];
  errorCellId: string | null;
};

export type CircuitMove =
  | { type: 'extend'; cellId: string }
  | { type: 'backtrack' }
  | { type: 'reset' };

export type RouteCellKind = 'source' | 'relay' | 'exit' | 'trap' | 'blocked';

export type RouteCellConfig = {
  id: string;
  kind: RouteCellKind;
  label?: LocalizedText;
};

export type RouteConfig = {
  columns: number;
  cells: RouteCellConfig[];
};

export type RouteState = {
  openCellIds: string[];
  flowCellIds: string[];
  triggeredTrapIds: string[];
};

export type RouteMove = { type: 'toggle'; cellId: string } | { type: 'reset' };

export type PatternCellConfig = {
  id: string;
  label?: LocalizedText;
  locked?: boolean;
};

export type PatternConfig = {
  columns: number;
  cells: PatternCellConfig[];
  pattern: string[];
};

export type PatternState = {
  progress: number;
  errorCellId: string | null;
};

export type PatternMove = { type: 'activate'; cellId: string } | { type: 'reset' };
