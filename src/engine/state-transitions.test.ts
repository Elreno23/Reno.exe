import { describe, expect, it } from 'vitest';
import type { LocalizedText, MediaAsset } from '@/types/content';
import type {
  EndingNode,
  NarrativeFlags,
  NarrativeNode,
  NarrativeState,
} from '@/types/narrative';
import type { NarrativeAction } from './actions';
import { buildGraph } from './graph';
import { createInitialState, createNarrativeReducer } from './reducer';

const t = (es: string): LocalizedText => ({ es, en: es });

const media: MediaAsset = {
  kind: 'video',
  src: '/cinematics/test.mp4',
  poster: '/cinematics/test.svg',
  alt: t('Escena'),
};

const chapterNodes: NarrativeNode[] = [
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
      {
        label: t('Desarrollador'),
        next: 'ch1.4',
        sets: { identity_honest: true },
      },
      {
        label: t('Riesgo'),
        next: 'ch1.5',
        sets: { risk_taken: true },
      },
      {
        label: t('Confianza'),
        next: 'ch1.6',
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
    onSuccess: {
      sets: { data_recovered: true, alert_raised: true },
      next: 'ch1.5',
    },
    onMistake: { sets: { damage_taken: true } },
    onSkip: { sets: { time_lost: true }, next: 'ch1.6' },
  },
  {
    kind: 'cinematic',
    id: 'ch1.5',
    chapter: 'ch1',
    media,
    caption: t('Señal'),
    fallbackLines: [t('Sin señal')],
    onEnter: { cinematic_entered: true },
    next: 'end-ghost',
  },
  {
    kind: 'dialogue',
    id: 'ch1.6',
    chapter: 'ch1',
    speaker: 'skynet',
    lines: [t('Rastreando…')],
    next: 'end-ally',
  },
];

const endingNodes: EndingNode[] = [
  {
    kind: 'ending',
    id: 'end-ghost',
    conditions: [{ flag: 'skynet_aware', equals: true }],
    title: t('GHOST'),
    epilogue: [t('Epílogo GHOST')],
  },
  {
    kind: 'ending',
    id: 'end-ally',
    conditions: [{ flag: 'mutual_survival', equals: true }],
    title: t('ALLY'),
    epilogue: [t('Epílogo ALLY')],
  },
];

const graph = buildGraph(chapterNodes, endingNodes);
const reducer = createNarrativeReducer(graph);

function stateAt(nodeId: string, flags: NarrativeFlags = {}): NarrativeState {
  return { ...createInitialState(graph, nodeId), flags };
}

const allActions: NarrativeAction[] = [
  { type: 'ADVANCE' },
  { type: 'CHOOSE_OPTION', optionIndex: 0 },
  { type: 'PUZZLE_SUCCEEDED' },
  { type: 'PUZZLE_MISTAKE' },
  { type: 'PUZZLE_SKIPPED' },
];

describe('narrative state transition matrix', () => {
  it('advances dialogue, scene and cinematic nodes to their next node', () => {
    const fromScene = reducer(createInitialState(graph, 'ch1.1'), { type: 'ADVANCE' });
    expect(fromScene.currentNodeId).toBe('ch1.2');
    expect(fromScene.chapter).toBe('ch1');
    expect(fromScene.history.map((entry) => entry.nodeId)).toEqual(['ch1.1', 'ch1.2']);
    expect(fromScene.visitedNodeIds).toEqual(['ch1.1', 'ch1.2']);
    expect(fromScene.flags).toEqual({ scene_entered: true });

    const fromDialogue = reducer(stateAt('ch1.2'), { type: 'ADVANCE' });
    expect(fromDialogue.currentNodeId).toBe('ch1.3');

    const fromCinematic = reducer(stateAt('ch1.5'), { type: 'ADVANCE' });
    expect(fromCinematic.currentNodeId).toBe('end-ghost');
    expect(fromCinematic.completed).toBe(true);
    expect(fromCinematic.reachedEndingId).toBe('end-ghost');
  });

  it('ignores ADVANCE on choice, puzzle and ending nodes', () => {
    for (const nodeId of ['ch1.3', 'ch1.4', 'end-ghost', 'end-ally']) {
      const state = stateAt(nodeId);
      expect(reducer(state, { type: 'ADVANCE' })).toBe(state);
    }
  });

  it('applies chosen option sets and enters next through the choice transition', () => {
    const next = reducer(stateAt('ch1.3'), { type: 'CHOOSE_OPTION', optionIndex: 0 });

    expect(next.currentNodeId).toBe('ch1.4');
    expect(next.chapter).toBe('ch1');
    expect(next.flags).toEqual({ identity_honest: true });
    expect(next.history.map((entry) => entry.nodeId)).toEqual(['ch1.3', 'ch1.4']);
    expect(next.visitedNodeIds).toEqual(['ch1.3', 'ch1.4']);
    expect(next.completed).toBe(false);
    expect(next.reachedEndingId).toBeUndefined();
  });

  it('applies target onEnter flags after the chosen option sets', () => {
    const next = reducer(stateAt('ch1.3'), { type: 'CHOOSE_OPTION', optionIndex: 1 });

    expect(next.currentNodeId).toBe('ch1.5');
    expect(next.flags).toEqual({ risk_taken: true, cinematic_entered: true });
  });

  it('honors option conditions against current flags', () => {
    const locked = stateAt('ch1.3');
    expect(reducer(locked, { type: 'CHOOSE_OPTION', optionIndex: 2 })).toBe(locked);

    const wrongTrust = { ...locked, flags: { trust_level: 1 } };
    expect(reducer(wrongTrust, { type: 'CHOOSE_OPTION', optionIndex: 2 })).toBe(wrongTrust);

    const trusted = { ...locked, flags: { trust_level: 2, keep_me: true } };
    const next = reducer(trusted, { type: 'CHOOSE_OPTION', optionIndex: 2 });
    expect(next.currentNodeId).toBe('ch1.6');
    expect(next.flags).toEqual({ trust_level: 2, keep_me: true });
  });

  it.each([-1, 3, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'ignores out-of-range option index %s',
    (optionIndex) => {
      const state = stateAt('ch1.3');
      expect(reducer(state, { type: 'CHOOSE_OPTION', optionIndex })).toBe(state);
    },
  );

  it('ignores choice actions outside choice nodes', () => {
    for (const nodeId of ['ch1.1', 'ch1.2', 'ch1.4', 'ch1.5', 'ch1.6', 'end-ghost']) {
      const state = stateAt(nodeId);
      expect(reducer(state, { type: 'CHOOSE_OPTION', optionIndex: 0 })).toBe(state);
    }
  });

  it('succeeds a puzzle with onSuccess sets and target onEnter flags', () => {
    const next = reducer(stateAt('ch1.4'), { type: 'PUZZLE_SUCCEEDED' });

    expect(next.currentNodeId).toBe('ch1.5');
    expect(next.flags).toEqual({
      data_recovered: true,
      alert_raised: true,
      cinematic_entered: true,
    });
    expect(next.history.map((entry) => entry.nodeId)).toEqual(['ch1.4', 'ch1.5']);
    expect(next.visitedNodeIds).toEqual(['ch1.4', 'ch1.5']);
  });

  it('records a puzzle mistake in flags without moving or adding history', () => {
    const start = stateAt('ch1.4', { identity_honest: true });
    const next = reducer(start, { type: 'PUZZLE_MISTAKE' });

    expect(next.currentNodeId).toBe('ch1.4');
    expect(next.chapter).toBe('ch1');
    expect(next.flags).toEqual({ identity_honest: true, damage_taken: true });
    expect(next.history).toEqual(start.history);
    expect(next.visitedNodeIds).toEqual(start.visitedNodeIds);
    expect(next.completed).toBe(false);
    expect(start.flags).toEqual({ identity_honest: true });
  });

  it('skips a puzzle with onSkip sets and advances', () => {
    const next = reducer(stateAt('ch1.4'), { type: 'PUZZLE_SKIPPED' });

    expect(next.currentNodeId).toBe('ch1.6');
    expect(next.flags).toEqual({ time_lost: true });
    expect(next.completed).toBe(false);
  });

  it('ignores puzzle actions outside puzzle nodes', () => {
    const nonPuzzleNodeIds = ['ch1.1', 'ch1.2', 'ch1.3', 'ch1.5', 'ch1.6', 'end-ghost'];

    for (const nodeId of nonPuzzleNodeIds) {
      const state = stateAt(nodeId);
      expect(reducer(state, { type: 'PUZZLE_SUCCEEDED' })).toBe(state);
      expect(reducer(state, { type: 'PUZZLE_MISTAKE' })).toBe(state);
      expect(reducer(state, { type: 'PUZZLE_SKIPPED' })).toBe(state);
    }
  });

  it('enters a directly referenced ending without evaluating its conditions', () => {
    const next = reducer(stateAt('ch1.6'), { type: 'ADVANCE' });

    expect(next.currentNodeId).toBe('end-ally');
    expect(next.completed).toBe(true);
    expect(next.reachedEndingId).toBe('end-ally');
    expect(next.unlockedEndings).toEqual(['end-ally']);
    expect(next.chapter).toBe('ch1');
    expect(next.flags).toEqual({});
    expect(next.history.map((entry) => entry.nodeId)).toEqual(['ch1.6', 'end-ally']);
  });

  it('marks initial entry into an ending as completed', () => {
    const state = createInitialState(graph, 'end-ghost');

    expect(state.completed).toBe(true);
    expect(state.reachedEndingId).toBe('end-ghost');
    expect(state.unlockedEndings).toEqual(['end-ghost']);
    expect(state.history.map((entry) => entry.nodeId)).toEqual(['end-ghost']);
  });

  it('ignores every action once the current node is an ending', () => {
    const endingState = createInitialState(graph, 'end-ghost');

    for (const action of allActions) {
      expect(reducer(endingState, action)).toBe(endingState);
    }

    expect(
      reducer(endingState, { type: 'UNKNOWN' } as unknown as NarrativeAction),
    ).toBe(endingState);
  });

  it('accumulates unlocked endings without duplicates', () => {
    const withPrevious = {
      ...stateAt('ch1.5'),
      unlockedEndings: ['end-ally'],
    };
    const next = reducer(withPrevious, { type: 'ADVANCE' });
    expect(next.unlockedEndings).toEqual(['end-ally', 'end-ghost']);

    const alreadyUnlocked = {
      ...stateAt('ch1.5'),
      unlockedEndings: ['end-ghost'],
    };
    expect(reducer(alreadyUnlocked, { type: 'ADVANCE' }).unlockedEndings).toEqual(['end-ghost']);
  });

  it('does not duplicate visited nodes when revisiting a node', () => {
    const state = {
      ...stateAt('ch1.2'),
      visitedNodeIds: ['ch1.1', 'ch1.2', 'ch1.3'],
    };
    const next = reducer(state, { type: 'ADVANCE' });

    expect(next.currentNodeId).toBe('ch1.3');
    expect(next.visitedNodeIds).toEqual(['ch1.1', 'ch1.2', 'ch1.3']);
    expect(next.history.map((entry) => entry.nodeId)).toEqual(['ch1.2', 'ch1.3']);
  });

  it('ignores unknown actions', () => {
    const state = stateAt('ch1.2');
    const action = { type: 'UNKNOWN' } as unknown as NarrativeAction;

    expect(reducer(state, action)).toBe(state);
  });

  it('never mutates the previous state during any transition', () => {
    const transitions: Array<[NarrativeState, NarrativeAction]> = [
      [stateAt('ch1.1'), { type: 'ADVANCE' }],
      [stateAt('ch1.3'), { type: 'CHOOSE_OPTION', optionIndex: 0 }],
      [stateAt('ch1.4'), { type: 'PUZZLE_SUCCEEDED' }],
      [stateAt('ch1.4'), { type: 'PUZZLE_MISTAKE' }],
      [stateAt('ch1.4'), { type: 'PUZZLE_SKIPPED' }],
      [createInitialState(graph, 'ch1.5'), { type: 'ADVANCE' }],
    ];

    for (const [state, action] of transitions) {
      const snapshot = structuredClone(state);
      reducer(state, action);
      expect(state).toEqual(snapshot);
    }
  });

  it('maintains history and visited invariants after successful transitions', () => {
    const transitions: Array<[NarrativeState, NarrativeAction]> = [
      [stateAt('ch1.1'), { type: 'ADVANCE' }],
      [stateAt('ch1.3'), { type: 'CHOOSE_OPTION', optionIndex: 0 }],
      [stateAt('ch1.4'), { type: 'PUZZLE_SUCCEEDED' }],
      [stateAt('ch1.4'), { type: 'PUZZLE_SKIPPED' }],
      [stateAt('ch1.5'), { type: 'ADVANCE' }],
    ];

    for (const [state, action] of transitions) {
      const next = reducer(state, action);
      const historyNodeIds = next.history.map((entry) => entry.nodeId);

      expect(historyNodeIds.length).toBe(state.history.length + 1);
      expect(historyNodeIds.at(-1)).toBe(next.currentNodeId);
      expect(next.history.at(-1)?.at).toEqual(expect.any(Number));
      expect(next.visitedNodeIds).toContain(next.currentNodeId);
      expect(new Set(next.visitedNodeIds).size).toBe(next.visitedNodeIds.length);
    }
  });
});
