import type { NarrativeNode, NodeId } from '@/types/narrative';

export type NarrativeGraph = {
  readonly nodes: Readonly<Record<NodeId, NarrativeNode>>;
  readonly order: readonly NodeId[];
};

export function buildGraph(...chapters: readonly (readonly NarrativeNode[])[]): NarrativeGraph {
  const nodes: Record<NodeId, NarrativeNode> = {};
  const order: NodeId[] = [];

  for (const chapterNodes of chapters) {
    for (const node of chapterNodes) {
      if (nodes[node.id] !== undefined) {
        throw new Error(`Duplicate narrative node id: ${node.id}`);
      }
      nodes[node.id] = node;
      order.push(node.id);
    }
  }

  return { nodes, order };
}

export function getNode(graph: NarrativeGraph, nodeId: NodeId): NarrativeNode {
  const node = graph.nodes[nodeId];
  if (!node) {
    throw new Error(`Unknown narrative node id: ${nodeId}`);
  }
  return node;
}
