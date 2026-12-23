import type { EndingId, NarrativeFlags } from '@/types/narrative';
import { areConditionsMet } from './flags';
import type { NarrativeGraph } from './graph';

export const ENDING_DISPATCH_TARGET = 'ending:resolve';

export function resolveEnding(graph: NarrativeGraph, flags: NarrativeFlags): EndingId | null {
  for (const id of graph.order) {
    const node = graph.nodes[id];
    if (!node || node.kind !== 'ending') continue;
    if (!node.conditions || node.conditions.length === 0) continue;
    if (areConditionsMet(flags, node.conditions)) return node.id;
  }
  return null;
}
