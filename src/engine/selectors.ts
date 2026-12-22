import type { NarrativeNode, NarrativeOption, NarrativeState } from '@/types/narrative';
import { areConditionsMet } from './flags';
import { getNode, type NarrativeGraph } from './graph';

export type SelectableOption = {
  index: number;
  option: NarrativeOption;
};

export function getCurrentNode(state: NarrativeState, graph: NarrativeGraph): NarrativeNode {
  return getNode(graph, state.currentNodeId);
}

export function getSelectableOptions(
  state: NarrativeState,
  graph: NarrativeGraph,
): SelectableOption[] {
  const node = getCurrentNode(state, graph);
  if (node.kind !== 'choice') return [];

  return node.options
    .map((option, index) => ({ index, option }))
    .filter(({ option }) => areConditionsMet(state.flags, option.conditions));
}
