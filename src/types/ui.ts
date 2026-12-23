import type { LocalizedText, Speaker } from './content';

export type { Speaker };

export type IndicatorTone = 'nominal' | 'warning' | 'alert' | 'neutral';

export type IndicatorShape = 'dot' | 'triangle' | 'square' | 'diamond';

export type StatusIndicatorViewModel = {
  id: 'connection' | 'surveillance' | 'threat';
  label: LocalizedText;
  value: LocalizedText;
  tone: IndicatorTone;
  shape: IndicatorShape;
};

export type HqStatusViewModel = {
  connection: StatusIndicatorViewModel;
  surveillance: StatusIndicatorViewModel;
  threat: StatusIndicatorViewModel;
};

export type CharacterViewModel = {
  name: LocalizedText;
  role: LocalizedText;
};

export type ActionVariant = 'primary' | 'secondary';

export type ActionViewModel = {
  id: string;
  label: LocalizedText;
  variant: ActionVariant;
  disabled?: boolean;
  loading?: boolean;
};

export type PuzzleCellState = 'idle' | 'active' | 'connected' | 'blocked' | 'error';

export type PuzzleCellViewModel = {
  id: string;
  label?: LocalizedText;
  state: PuzzleCellState;
  interactive?: boolean;
  pressed?: boolean;
};

export type TerminalLineViewModel = {
  id: string;
  speaker: Speaker;
  text: LocalizedText;
};

