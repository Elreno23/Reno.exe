export type NarrativeAction =
  | { type: 'ADVANCE' }
  | { type: 'CHOOSE_OPTION'; optionIndex: number }
  | { type: 'PUZZLE_SUCCEEDED' }
  | { type: 'PUZZLE_MISTAKE' }
  | { type: 'PUZZLE_SKIPPED' };
