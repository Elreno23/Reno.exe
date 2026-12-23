import type { LocalizedText } from '@/types/content';
import type {
  CircuitConfig,
  CircuitMove,
  CircuitState,
  PatternConfig,
  PatternMove,
  PatternState,
  PuzzleDefinition,
  RouteConfig,
  RouteMove,
  RouteState,
} from '@/types/puzzle';

export type CircuitPuzzleInstance = {
  id: string;
  kind: 'circuit';
  title: LocalizedText;
  config: CircuitConfig;
  definition: PuzzleDefinition<CircuitState, CircuitMove>;
};

export type RoutePuzzleInstance = {
  id: string;
  kind: 'route';
  title: LocalizedText;
  config: RouteConfig;
  definition: PuzzleDefinition<RouteState, RouteMove>;
};

export type PatternPuzzleInstance = {
  id: string;
  kind: 'pattern';
  title: LocalizedText;
  config: PatternConfig;
  definition: PuzzleDefinition<PatternState, PatternMove>;
};

export type PuzzleInstance =
  | CircuitPuzzleInstance
  | RoutePuzzleInstance
  | PatternPuzzleInstance;
