import { describe, expect, it } from 'vitest';
import type { LocalizedText, MediaAsset } from '@/types/content';
import { NARRATIVE_STATE_VERSION, type NarrativeNode } from '@/types/narrative';
import { buildGraph } from './graph';
import { createInitialState, createNarrativeReducer } from './reducer';
import { getCurrentNode, getSelectableOptions } from './selectors';

const t = (es: string): LocalizedText => ({ es, en: es });

const media: MediaAsset = {
  kind: 'video',
  src: '/cinematics/test.mp4',
  poster: '/cinematics/test.svg',
  alt: t('Escena'),
};

function buildFixtureGraph() {
  const chapterOne: NarrativeNode[] = [
    {
      kind: 'scene',
      id: 'ch1.1',
      chapter: 'ch1',
      effect: 'calm',
      lines: [t('Inicio')],
      onEnter: { scene_entered: true },
      next: 'ch1.2',
    },
    {
      kind: 'dialogue',
      id: 'ch1.2',
      chapter: 'ch1',
      speaker: 'reno',
      lines: [t('Hola')],
      next: 'ch1.3',
    },
    {
      kind: 'choice',
      id: 'ch1.3',
      chapter: 'ch1',
      prompt: t('¿Quién eres?'),
      options: [
        { label: t('Soy desarrollador'), next: 'ch1.4', sets: { identity_honest: true } },
        { label: t('No respondo'), next: 'ch1.5', sets: { trust_level: 0 } },
        {
          label: t('Sé exactamente qué pasó'),
          next: 'ch1.5',
          conditions: [{ flag: 'trust_level', equals: 2 }],
        },
      ],
    },
    {
      kind: 'puzzle',
      id: 'ch1.4',
      chapter: 'ch1',
      puzzleId: 'circuit-1',
      prompt: t('Repara el circuito'),
      instructions: t('Conecta los nodos'),
      hint: t('Empieza por la izquierda'),
      onSuccess: { sets: { circuit_done: true }, next: 'ch1.6' },
      onMistake: { sets: { alert_raised: true } },
      onSkip: { sets: { time_lost: true }, next: 'ch1.6' },
    },
    {
      kind: 'dialogue',
      id: 'ch1.5',
      chapter: 'ch1',
      speaker: 'skynet',
      lines: [t('Rastreando…')],
      next: 'end1',
    },
    {
      kind: 'cinematic',
      id: 'ch1.6',
      chapter: 'ch1',
      media,
      caption: t('Señal'),
      fallbackLines: [t('Sin señal')],
      next: 'end1',
    },
  ];

  const chapterTwo: NarrativeNode[] = [
    {
      kind: 'ending',
      id: 'end1',
      title: t('Final seguro'),
      epilogue: [t('Fin')],
      achievement: 'ACH_SAFE',
    },
  ];

  return buildGraph(chapterOne, chapterTwo);
}

describe('createInitialState', () => {
  it('enters the entry node, records it and applies onEnter flags', () => {
    const graph = buildFixtureGraph();
    const state = createInitialState(graph, 'ch1.1');

    expect(state.version).toBe(NARRATIVE_STATE_VERSION);
    expect(state.currentNodeId).toBe('ch1.1');
    expect(state.chapter).toBe('ch1');
    expect(state.flags).toEqual({ scene_entered: true });
    expect(state.visitedNodeIds).toEqual(['ch1.1']);
    expect(state.history.map((entry) => entry.nodeId)).toEqual(['ch1.1']);
    expect(state.completed).toBe(false);
    expect(state.reachedEndingId).toBeUndefined();
    expect(state.unlockedEndings).toEqual([]);
  });

  it('throws for an unknown entry node', () => {
    const graph = buildFixtureGraph();
    expect(() => createInitialState(graph, 'missing')).toThrow(
      /Unknown narrative node id: missing/,
    );
  });
});

describe('narrative reducer', () => {
  it('advances through scene and dialogue nodes', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    let state = createInitialState(graph, 'ch1.1');

    state = reducer(state, { type: 'ADVANCE' });
    expect(state.currentNodeId).toBe('ch1.2');

    state = reducer(state, { type: 'ADVANCE' });
    expect(state.currentNodeId).toBe('ch1.3');
    expect(state.visitedNodeIds).toEqual(['ch1.1', 'ch1.2', 'ch1.3']);
    expect(state.history.map((entry) => entry.nodeId)).toEqual(['ch1.1', 'ch1.2', 'ch1.3']);
  });

  it('ignores ADVANCE on non-advanceable nodes', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atChoice = createInitialState(graph, 'ch1.3');

    expect(reducer(atChoice, { type: 'ADVANCE' })).toBe(atChoice);
  });

  it('applies chosen option flags and enters the next node', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atChoice = createInitialState(graph, 'ch1.3');

    const next = reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 0 });

    expect(next.currentNodeId).toBe('ch1.4');
    expect(next.chapter).toBe('ch1');
    expect(next.flags).toEqual({ identity_honest: true });
    expect(next.visitedNodeIds).toEqual(['ch1.3', 'ch1.4']);
    expect(next.history.map((entry) => entry.nodeId)).toEqual(['ch1.3', 'ch1.4']);
  });

  it('does not mutate the previous state', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atChoice = createInitialState(graph, 'ch1.3');
    const snapshot = structuredClone(atChoice);

    reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 0 });

    expect(atChoice).toEqual(snapshot);
  });

  it('ignores options with unmet conditions, out-of-range indices or wrong node types', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atChoice = createInitialState(graph, 'ch1.3');

    expect(reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 2 })).toBe(atChoice);
    expect(reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 99 })).toBe(atChoice);
    expect(reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: -1 })).toBe(atChoice);

    const atDialogue = createInitialState(graph, 'ch1.2');
    expect(reducer(atDialogue, { type: 'CHOOSE_OPTION', optionIndex: 0 })).toBe(atDialogue);
  });

  it('allows a gated option once its conditions are met', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const base = createInitialState(graph, 'ch1.3');
    const trusted = { ...base, flags: { trust_level: 2 } };

    const next = reducer(trusted, { type: 'CHOOSE_OPTION', optionIndex: 2 });
    expect(next.currentNodeId).toBe('ch1.5');
  });

  it('records puzzle mistakes without leaving the node', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atPuzzle = createInitialState(graph, 'ch1.4');

    const next = reducer(atPuzzle, { type: 'PUZZLE_MISTAKE' });

    expect(next.currentNodeId).toBe('ch1.4');
    expect(next.flags).toEqual({ alert_raised: true });
    expect(next.history).toHaveLength(1);
    expect(next.visitedNodeIds).toEqual(['ch1.4']);
  });

  it('completes a puzzle on success with onSuccess flags', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atPuzzle = createInitialState(graph, 'ch1.4');

    const next = reducer(atPuzzle, { type: 'PUZZLE_SUCCEEDED' });

    expect(next.currentNodeId).toBe('ch1.6');
    expect(next.flags).toEqual({ circuit_done: true });
  });

  it('skips a puzzle with onSkip flags and advances', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atPuzzle = createInitialState(graph, 'ch1.4');

    const next = reducer(atPuzzle, { type: 'PUZZLE_SKIPPED' });

    expect(next.currentNodeId).toBe('ch1.6');
    expect(next.flags).toEqual({ time_lost: true });
  });

  it('ignores puzzle actions outside puzzle nodes', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const atDialogue = createInitialState(graph, 'ch1.2');

    expect(reducer(atDialogue, { type: 'PUZZLE_SUCCEEDED' })).toBe(atDialogue);
    expect(reducer(atDialogue, { type: 'PUZZLE_MISTAKE' })).toBe(atDialogue);
    expect(reducer(atDialogue, { type: 'PUZZLE_SKIPPED' })).toBe(atDialogue);
  });

  it('marks the run completed when entering an ending and keeps the last chapter', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    let state = createInitialState(graph, 'ch1.6');

    state = reducer(state, { type: 'ADVANCE' });

    expect(state.currentNodeId).toBe('end1');
    expect(state.chapter).toBe('ch1');
    expect(state.completed).toBe(true);
    expect(state.reachedEndingId).toBe('end1');
    expect(state.unlockedEndings).toEqual(['end1']);
  });

  it('does not duplicate an already unlocked ending', () => {
    const graph = buildFixtureGraph();
    const reducer = createNarrativeReducer(graph);
    const base = createInitialState(graph, 'ch1.5');
    const state = { ...base, unlockedEndings: ['end1'] };

    const next = reducer(state, { type: 'ADVANCE' });

    expect(next.currentNodeId).toBe('end1');
    expect(next.unlockedEndings).toEqual(['end1']);
  });

  it('throws when a node points to an unknown id', () => {
    const dangling: NarrativeNode[] = [
      {
        kind: 'dialogue',
        id: 'a',
        chapter: 'ch1',
        speaker: 'reno',
        lines: [t('x')],
        next: 'ghost',
      },
    ];
    const graph = buildGraph(dangling);
    const reducer = createNarrativeReducer(graph);
    const state = createInitialState(graph, 'a');

    expect(() => reducer(state, { type: 'ADVANCE' })).toThrow(
      /Unknown narrative node id: ghost/,
    );
  });
});

describe('selectors', () => {
  it('returns the current node', () => {
    const graph = buildFixtureGraph();
    const state = createInitialState(graph, 'ch1.2');
    expect(getCurrentNode(state, graph).id).toBe('ch1.2');
  });

  it('returns selectable options with their original indices', () => {
    const graph = buildFixtureGraph();
    const state = createInitialState(graph, 'ch1.3');

    expect(getSelectableOptions(state, graph).map(({ index }) => index)).toEqual([0, 1]);

    const trusted = { ...state, flags: { trust_level: 2 } };
    expect(getSelectableOptions(trusted, graph).map(({ index }) => index)).toEqual([0, 1, 2]);
  });

  it('returns an empty list for non-choice nodes', () => {
    const graph = buildFixtureGraph();
    const state = createInitialState(graph, 'ch1.2');
    expect(getSelectableOptions(state, graph)).toEqual([]);
  });
});
