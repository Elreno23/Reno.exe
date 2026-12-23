import type { ChapterId, NodeId, NarrativeNode } from '@/types/narrative';
import type { NarrativeGraph } from './graph';

export type GraphValidationIssueCode =
  | 'missing-entry'
  | 'dangling-target'
  | 'unreachable-node'
  | 'dead-end-node'
  | 'cycle'
  | 'empty-choice-options'
  | 'choice-without-unconditional-option'
  | 'missing-ending-conditions'
  | 'prohibited-ending-flag'
  | 'resolution-target-missing'
  | 'resolution-target-multiple'
  | 'resolution-target-wrong-node'
  | 'resolution-target-wrong-chapter';

export type GraphValidationIssue = {
  code: GraphValidationIssueCode;
  nodeId?: NodeId;
  targetId?: string;
  flag?: string;
  cycle?: NodeId[];
};

export type NarrativeGraphValidationOptions = {
  entryNodeId: NodeId;
  resolutionTarget?: string;
  resolutionChapter?: ChapterId;
  prohibitedEndingFlags?: readonly string[];
};

function getTransitions(node: NarrativeNode): string[] {
  switch (node.kind) {
    case 'dialogue':
    case 'scene':
    case 'cinematic':
      return [node.next];
    case 'choice':
      return node.options.map((option) => option.next);
    case 'puzzle':
      return [node.onSuccess.next, node.onSkip.next];
    case 'ending':
      return [];
  }
}

function getOrderIndex(graph: NarrativeGraph): Map<NodeId, number> {
  return new Map(graph.order.map((nodeId, index) => [nodeId, index]));
}

function findCycleIssues(
  graph: NarrativeGraph,
  adjacency: ReadonlyMap<NodeId, readonly NodeId[]>,
): GraphValidationIssue[] {
  let nextIndex = 0;
  const indices = new Map<NodeId, number>();
  const lowLinks = new Map<NodeId, number>();
  const stack: NodeId[] = [];
  const onStack = new Set<NodeId>();
  const orderIndex = getOrderIndex(graph);
  const issues: GraphValidationIssue[] = [];

  const strongConnect = (nodeId: NodeId): void => {
    const nodeIndex = nextIndex;
    nextIndex += 1;
    indices.set(nodeId, nodeIndex);
    lowLinks.set(nodeId, nodeIndex);
    stack.push(nodeId);
    onStack.add(nodeId);

    for (const targetId of adjacency.get(nodeId) ?? []) {
      if (!indices.has(targetId)) {
        strongConnect(targetId);
        lowLinks.set(
          nodeId,
          Math.min(lowLinks.get(nodeId) ?? nodeIndex, lowLinks.get(targetId) ?? nodeIndex),
        );
      } else if (onStack.has(targetId)) {
        lowLinks.set(
          nodeId,
          Math.min(lowLinks.get(nodeId) ?? nodeIndex, indices.get(targetId) ?? nodeIndex),
        );
      }
    }

    if (lowLinks.get(nodeId) !== indices.get(nodeId)) return;

    const component: NodeId[] = [];
    let member: NodeId | undefined;
    do {
      member = stack.pop();
      if (member === undefined) break;
      onStack.delete(member);
      component.push(member);
    } while (member !== nodeId);

    if (component.length === 0) return;

    const sorted = [...component].sort(
      (left, right) => (orderIndex.get(left) ?? 0) - (orderIndex.get(right) ?? 0),
    );
    const first = sorted[0];
    const selfLoop = adjacency.get(first)?.includes(first) ?? false;

    if (sorted.length > 1 || selfLoop) {
      issues.push({ code: 'cycle', nodeId: first, cycle: sorted });
    }
  };

  for (const nodeId of graph.order) {
    if (!indices.has(nodeId)) strongConnect(nodeId);
  }

  return issues;
}

function collectReachable(
  entryNodeId: NodeId,
  adjacency: ReadonlyMap<NodeId, readonly NodeId[]>,
): Set<NodeId> {
  const reachable = new Set<NodeId>([entryNodeId]);
  const queue: NodeId[] = [entryNodeId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined) break;

    for (const targetId of adjacency.get(current) ?? []) {
      if (reachable.has(targetId)) continue;
      reachable.add(targetId);
      queue.push(targetId);
    }
  }

  return reachable;
}

function createReverseAdjacency(
  graph: NarrativeGraph,
  adjacency: ReadonlyMap<NodeId, readonly NodeId[]>,
): Map<NodeId, NodeId[]> {
  const reverse = new Map<NodeId, NodeId[]>();
  for (const nodeId of graph.order) reverse.set(nodeId, []);

  for (const [sourceId, targets] of adjacency) {
    for (const targetId of targets) {
      reverse.get(targetId)?.push(sourceId);
    }
  }

  return reverse;
}

export function validateNarrativeGraph(
  graph: NarrativeGraph,
  options: NarrativeGraphValidationOptions,
): GraphValidationIssue[] {
  const issues: GraphValidationIssue[] = [];
  const adjacency = new Map<NodeId, NodeId[]>();
  for (const nodeId of graph.order) adjacency.set(nodeId, []);

  const entryExists = graph.nodes[options.entryNodeId] !== undefined;
  if (!entryExists) {
    issues.push({ code: 'missing-entry', nodeId: options.entryNodeId });
  }

  const prohibitedFlags = new Set(options.prohibitedEndingFlags ?? []);
  const resolutionEdges: Array<{ from: NodeId; node: NarrativeNode }> = [];

  for (const nodeId of graph.order) {
    const node = graph.nodes[nodeId];
    if (!node) continue;

    if (node.kind === 'choice') {
      if (node.options.length === 0) {
        issues.push({ code: 'empty-choice-options', nodeId });
      } else if (
        !node.options.some((option) => !option.conditions || option.conditions.length === 0)
      ) {
        issues.push({ code: 'choice-without-unconditional-option', nodeId });
      }
    }

    if (node.kind === 'ending') {
      if (!node.conditions || node.conditions.length === 0) {
        issues.push({ code: 'missing-ending-conditions', nodeId });
      } else {
        for (const condition of node.conditions) {
          if (prohibitedFlags.has(condition.flag)) {
            issues.push({
              code: 'prohibited-ending-flag',
              nodeId,
              flag: condition.flag,
            });
          }
        }
      }
    }

    for (const targetId of getTransitions(node)) {
      if (options.resolutionTarget !== undefined && targetId === options.resolutionTarget) {
        resolutionEdges.push({ from: nodeId, node });
        continue;
      }

      if (graph.nodes[targetId] === undefined) {
        issues.push({ code: 'dangling-target', nodeId, targetId });
      } else {
        adjacency.get(nodeId)?.push(targetId);
      }
    }
  }

  if (options.resolutionTarget !== undefined) {
    if (resolutionEdges.length === 0) {
      issues.push({ code: 'resolution-target-missing' });
    }
    if (resolutionEdges.length > 1) {
      issues.push({ code: 'resolution-target-multiple' });
    }

    const resolvableEndingIds = graph.order.filter((nodeId) => {
      const node = graph.nodes[nodeId];
      return node?.kind === 'ending' && !!node.conditions && node.conditions.length > 0;
    });

    for (const { from, node } of resolutionEdges) {
      if (node.kind !== 'dialogue' && node.kind !== 'scene' && node.kind !== 'cinematic') {
        issues.push({ code: 'resolution-target-wrong-node', nodeId: from });
      }
      if (
        options.resolutionChapter !== undefined &&
        node.kind !== 'ending' &&
        node.chapter !== options.resolutionChapter
      ) {
        issues.push({ code: 'resolution-target-wrong-chapter', nodeId: from });
      }
      for (const endingId of resolvableEndingIds) {
        adjacency.get(from)?.push(endingId);
      }
    }
  }

  issues.push(...findCycleIssues(graph, adjacency));

  if (entryExists) {
    const reachable = collectReachable(options.entryNodeId, adjacency);
    for (const nodeId of graph.order) {
      if (!reachable.has(nodeId)) {
        issues.push({ code: 'unreachable-node', nodeId });
      }
    }
  }

  const reverse = createReverseAdjacency(graph, adjacency);
  const canReachEnding = new Set<NodeId>();
  const queue: NodeId[] = [];

  for (const nodeId of graph.order) {
    if (graph.nodes[nodeId]?.kind !== 'ending') continue;
    canReachEnding.add(nodeId);
    queue.push(nodeId);
  }

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined) break;

    for (const sourceId of reverse.get(current) ?? []) {
      if (canReachEnding.has(sourceId)) continue;
      canReachEnding.add(sourceId);
      queue.push(sourceId);
    }
  }

  for (const nodeId of graph.order) {
    const node = graph.nodes[nodeId];
    if (node && node.kind !== 'ending' && !canReachEnding.has(nodeId)) {
      issues.push({ code: 'dead-end-node', nodeId });
    }
  }

  return issues;
}
