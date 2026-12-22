import type { Condition, FlagSets, NarrativeFlags } from '@/types/narrative';

export function applyFlagSets(flags: NarrativeFlags, sets?: FlagSets): NarrativeFlags {
  if (!sets || Object.keys(sets).length === 0) return flags;
  return { ...flags, ...sets };
}

export function matchesCondition(flags: NarrativeFlags, condition: Condition): boolean {
  if (condition.equals === undefined) return condition.flag in flags;
  return flags[condition.flag] === condition.equals;
}

export function areConditionsMet(
  flags: NarrativeFlags,
  conditions?: readonly Condition[],
): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((condition) => matchesCondition(flags, condition));
}
