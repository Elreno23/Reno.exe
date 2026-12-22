import { describe, expect, it } from 'vitest';
import type { NarrativeNode } from '@/types/narrative';
import { buildGraph, getNode } from './graph';

const node = (id: string): NarrativeNode => ({
  kind: 'dialogue',
  id,
  chapter: 'ch1',
  speaker: 'reno',
  lines: [{ es: 'hola', en: 'hi' }],
  next: 'end',
});

describe('buildGraph', () => {
  it('indexes nodes from all chapters preserving order', () => {
    const graph = buildGraph([node('a'), node('b')], [node('c')]);

    expect(graph.order).toEqual(['a', 'b', 'c']);
    expect(Object.keys(graph.nodes)).toEqual(['a', 'b', 'c']);
    expect(graph.nodes.a?.id).toBe('a');
    expect(graph.nodes.c?.id).toBe('c');
  });

  it('throws when a node id is duplicated across chapters', () => {
    expect(() => buildGraph([node('a')], [node('a')])).toThrow(
      /Duplicate narrative node id: a/,
    );
  });
});

describe('getNode', () => {
  it('returns the node by id', () => {
    const b = node('b');
    const graph = buildGraph([node('a'), b]);
    expect(getNode(graph, 'b')).toBe(b);
  });

  it('throws for an unknown id', () => {
    const graph = buildGraph([node('a')]);
    expect(() => getNode(graph, 'ghost')).toThrow(/Unknown narrative node id: ghost/);
  });
});
