import type { FlagValue } from '@/types/narrative';

export type FlagClassification = 'narrative' | 'puzzle-consequence';

type BaseFlagDefinition = {
  name: string;
  classification: FlagClassification;
};

export type BooleanFlagDefinition = BaseFlagDefinition & {
  kind: 'boolean';
};

export type NumberFlagDefinition = BaseFlagDefinition & {
  kind: 'number';
  min: number;
  max: number;
};

export type FlagDefinition = BooleanFlagDefinition | NumberFlagDefinition;

export const PUZZLE_CONSEQUENCE_FLAGS = [
  'alert_raised',
  'damage_taken',
  'time_lost',
] as const;

export const FLAG_DEFINITIONS: readonly FlagDefinition[] = [
  { name: 'identity_honest', kind: 'boolean', classification: 'narrative' },
  { name: 'trust_level', kind: 'number', min: 0, max: 2, classification: 'narrative' },
  { name: 'risk_taken', kind: 'boolean', classification: 'narrative' },
  { name: 'data_recovered', kind: 'boolean', classification: 'narrative' },
  { name: 'reno_down', kind: 'boolean', classification: 'narrative' },
  { name: 'mutual_survival', kind: 'boolean', classification: 'narrative' },
  { name: 'reno_sacrificed', kind: 'boolean', classification: 'narrative' },
  { name: 'extraction_failed', kind: 'boolean', classification: 'narrative' },
  { name: 'skynet_aware', kind: 'boolean', classification: 'narrative' },
  { name: 'alert_raised', kind: 'boolean', classification: 'puzzle-consequence' },
  { name: 'damage_taken', kind: 'boolean', classification: 'puzzle-consequence' },
  { name: 'time_lost', kind: 'boolean', classification: 'puzzle-consequence' },
];

const DEFINITIONS_BY_NAME = new Map(
  FLAG_DEFINITIONS.map((definition) => [definition.name, definition]),
);

export function getFlagDefinition(name: string): FlagDefinition | undefined {
  return DEFINITIONS_BY_NAME.get(name);
}

export function isNarrativeFlag(name: string): boolean {
  return getFlagDefinition(name)?.classification === 'narrative';
}

export function isPuzzleConsequenceFlag(name: string): boolean {
  return getFlagDefinition(name)?.classification === 'puzzle-consequence';
}

export function isValidFlagValue(name: string, value: unknown): value is FlagValue {
  const definition = getFlagDefinition(name);
  if (!definition) return false;

  if (definition.kind === 'boolean') return typeof value === 'boolean';

  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= definition.min &&
    value <= definition.max
  );
}
