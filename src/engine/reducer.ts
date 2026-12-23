import {
  NARRATIVE_STATE_VERSION,
  type EndingId,
  type NarrativeState,
  type NodeId,
} from '@/types/narrative';
import type { NarrativeAction } from './actions';
import { ENDING_DISPATCH_TARGET, resolveEnding } from './endings';
import { applyFlagSets, areConditionsMet } from './flags';
import { getNode, type NarrativeGraph } from './graph';

function enterNode(
  state: NarrativeState,
  graph: NarrativeGraph,
  nodeId: NodeId,
): NarrativeState {
  const node = getNode(graph, nodeId);

  let next: NarrativeState = {
    ...state,
    currentNodeId: nodeId,
    history: [...state.history, { nodeId, at: Date.now() }],
    visitedNodeIds: state.visitedNodeIds.includes(nodeId)
      ? state.visitedNodeIds
      : [...state.visitedNodeIds, nodeId],
  };

  if (node.kind !== 'ending') {
    next = { ...next, chapter: node.chapter };
  }

  if (node.kind === 'dialogue' || node.kind === 'scene' || node.kind === 'cinematic') {
    if (node.onEnter) {
      next = { ...next, flags: applyFlagSets(next.flags, node.onEnter) };
    }
  }

  if (node.kind === 'ending') {
    next = {
      ...next,
      completed: true,
      reachedEndingId: node.id,
      unlockedEndings: next.unlockedEndings.includes(node.id)
        ? next.unlockedEndings
        : [...next.unlockedEndings, node.id],
    };
  }

  return next;
}

function enterTarget(
  state: NarrativeState,
  graph: NarrativeGraph,
  target: NodeId | EndingId,
): NarrativeState {
  if (target !== ENDING_DISPATCH_TARGET) return enterNode(state, graph, target);

  const endingId = resolveEnding(graph, state.flags);
  if (!endingId) {
    throw new Error('No ending conditions matched the current flags');
  }
  return enterNode(state, graph, endingId);
}

export function createInitialState(graph: NarrativeGraph, entryNodeId: NodeId): NarrativeState {
  const empty: NarrativeState = {
    version: NARRATIVE_STATE_VERSION,
    currentNodeId: entryNodeId,
    chapter: '',
    flags: {},
    visitedNodeIds: [],
    history: [],
    unlockedEndings: [],
    completed: false,
  };

  return enterNode(empty, graph, entryNodeId);
}

export function createNarrativeReducer(graph: NarrativeGraph) {
  return function narrativeReducer(state: NarrativeState, action: NarrativeAction): NarrativeState {
    const node = getNode(graph, state.currentNodeId);

    switch (action.type) {
      case 'ADVANCE': {
        if (node.kind === 'dialogue' || node.kind === 'scene' || node.kind === 'cinematic') {
          return enterTarget(state, graph, node.next);
        }
        return state;
      }

      case 'CHOOSE_OPTION': {
        if (node.kind !== 'choice') return state;
        const option = node.options[action.optionIndex];
        if (!option || !areConditionsMet(state.flags, option.conditions)) return state;
        return enterTarget(
          { ...state, flags: applyFlagSets(state.flags, option.sets) },
          graph,
          option.next,
        );
      }

      case 'PUZZLE_SUCCEEDED': {
        if (node.kind !== 'puzzle') return state;
        return enterTarget(
          { ...state, flags: applyFlagSets(state.flags, node.onSuccess.sets) },
          graph,
          node.onSuccess.next,
        );
      }

      case 'PUZZLE_MISTAKE': {
        if (node.kind !== 'puzzle') return state;
        return { ...state, flags: applyFlagSets(state.flags, node.onMistake.sets) };
      }

      case 'PUZZLE_SKIPPED': {
        if (node.kind !== 'puzzle') return state;
        return enterTarget(
          { ...state, flags: applyFlagSets(state.flags, node.onSkip.sets) },
          graph,
          node.onSkip.next,
        );
      }

      default:
        return state;
    }
  };
}
