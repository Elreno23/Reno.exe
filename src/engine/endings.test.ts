import { describe, expect, it } from 'vitest';
import type { LocalizedText } from '@/types/content';
import type { EndingNode, NarrativeFlags, NarrativeNode } from '@/types/narrative';
import { ENDING_DISPATCH_TARGET, resolveEnding } from './endings';
import { buildGraph } from './graph';
import { createInitialState, createNarrativeReducer } from './reducer';

const t = (es: string): LocalizedText => ({ es, en: es });

const endings: EndingNode[] = [
  {
    kind: 'ending',
    id: 'end-ally',
    conditions: [
      { flag: 'mutual_survival', equals: true },
      { flag: 'trust_level', equals: 2 },
    ],
    title: t('ALLY'),
    epilogue: [t('Epílogo ALLY')],
  },
  {
    kind: 'ending',
    id: 'end-martyr',
    conditions: [{ flag: 'reno_sacrificed', equals: true }],
    title: t('MARTYR'),
    epilogue: [t('Epílogo MARTYR')],
  },
  {
    kind: 'ending',
    id: 'end-extracted',
    conditions: [
      { flag: 'data_recovered', equals: true },
      { flag: 'reno_down', equals: true },
    ],
    title: t('EXTRACTED'),
    epilogue: [t('Epílogo EXTRACTED')],
  },
  {
    kind: 'ending',
    id: 'end-ghost',
    conditions: [
      { flag: 'extraction_failed', equals: true },
      { flag: 'skynet_aware', equals: true },
    ],
    title: t('GHOST'),
    epilogue: [t('Epílogo GHOST')],
  },
];

const graph = buildGraph(endings);

const allyFlags: NarrativeFlags = { mutual_survival: true, trust_level: 2 };
const martyrFlags: NarrativeFlags = { reno_sacrificed: true };
const extractedFlags: NarrativeFlags = { data_recovered: true, reno_down: true };
const ghostFlags: NarrativeFlags = { extraction_failed: true, skynet_aware: true };

const endingCases: [string, NarrativeFlags][] = [
  ['end-ally', allyFlags],
  ['end-martyr', martyrFlags],
  ['end-extracted', extractedFlags],
  ['end-ghost', ghostFlags],
];

describe('resolveEnding', () => {
  it.each(endingCases)('selects %s when its conditions are met', (endingId, flags) => {
    expect(resolveEnding(graph, flags)).toBe(endingId);
  });

  it('requires mutual_survival and trust_level 2 for ALLY', () => {
    for (const trust of [0, 1]) {
      expect(resolveEnding(graph, { mutual_survival: true, trust_level: trust })).toBeNull();
    }
    expect(resolveEnding(graph, { mutual_survival: true })).toBeNull();
    expect(resolveEnding(graph, { mutual_survival: false, trust_level: 2 })).toBeNull();
    expect(resolveEnding(graph, { trust_level: 2 })).toBeNull();
    expect(resolveEnding(graph, { mutual_survival: true })).toBeNull();
  });

  it('requires booleans to be exactly true', () => {
    expect(resolveEnding(graph, { reno_sacrificed: false })).toBeNull();
    expect(resolveEnding(graph, { data_recovered: false, reno_down: true })).toBeNull();
    expect(resolveEnding(graph, { data_recovered: true, reno_down: false })).toBeNull();
    expect(resolveEnding(graph, { extraction_failed: false, skynet_aware: true })).toBeNull();
    expect(resolveEnding(graph, { extraction_failed: true, skynet_aware: false })).toBeNull();
  });

  it('requires every flag of multi-flag endings', () => {
    expect(resolveEnding(graph, { data_recovered: true })).toBeNull();
    expect(resolveEnding(graph, { reno_down: true })).toBeNull();
    expect(resolveEnding(graph, { extraction_failed: true })).toBeNull();
    expect(resolveEnding(graph, { skynet_aware: true })).toBeNull();
  });

  it('ignores puzzle consequence flags and unrelated flags', () => {
    const puzzles = { alert_raised: true, damage_taken: true, time_lost: true };
    expect(resolveEnding(graph, puzzles)).toBeNull();
    expect(resolveEnding(graph, { ...ghostFlags, ...puzzles })).toBe('end-ghost');
    expect(resolveEnding(graph, { ...martyrFlags, ...puzzles, unrelated: 'x' })).toBe(
      'end-martyr',
    );
    expect(resolveEnding(graph, { extraction_failed: true, skynet_aware: true, ...puzzles })).toBe(
      'end-ghost',
    );
  });

  it('returns null when no conditions match', () => {
    expect(resolveEnding(graph, {})).toBeNull();
    expect(resolveEnding(graph, { identity_honest: true, risk_taken: true })).toBeNull();
  });

  it('resolves overlapping endings with ALLY > MARTYR > EXTRACTED > GHOST priority', () => {
    expect(resolveEnding(graph, { ...allyFlags, ...martyrFlags })).toBe('end-ally');
    expect(resolveEnding(graph, { ...allyFlags, ...extractedFlags })).toBe('end-ally');
    expect(resolveEnding(graph, { ...allyFlags, ...ghostFlags })).toBe('end-ally');
    expect(resolveEnding(graph, { ...martyrFlags, ...extractedFlags })).toBe('end-martyr');
    expect(resolveEnding(graph, { ...martyrFlags, ...ghostFlags })).toBe('end-martyr');
    expect(resolveEnding(graph, { ...extractedFlags, ...ghostFlags })).toBe('end-extracted');
    expect(resolveEnding(graph, { ...martyrFlags, ...extractedFlags, ...ghostFlags })).toBe(
      'end-martyr',
    );
    expect(
      resolveEnding(graph, { ...allyFlags, ...martyrFlags, ...extractedFlags, ...ghostFlags }),
    ).toBe('end-ally');
  });

  it('skips ending nodes without conditions and ignores non-ending nodes', () => {
    const withPreview = buildGraph(
      [
        {
          kind: 'ending',
          id: 'end-preview',
          title: t('Preview'),
          epilogue: [t('Preview')],
        },
        {
          kind: 'dialogue',
          id: 'ch1.1',
          chapter: 'ch1',
          speaker: 'reno',
          lines: [t('Hola')],
          next: ENDING_DISPATCH_TARGET,
          onEnter: { reno_sacrificed: true },
        },
      ],
      endings,
    );

    expect(resolveEnding(withPreview, ghostFlags)).toBe('end-ghost');
    expect(resolveEnding(withPreview, {})).toBeNull();
  });
});

describe('ending resolution in the reducer', () => {
  const chapterNodes: NarrativeNode[] = [
    {
      kind: 'dialogue',
      id: 'ch5.0',
      chapter: 'ch5',
      speaker: 'reno',
      lines: [t('Último tramo')],
      next: 'ch5.1',
    },
    {
      kind: 'scene',
      id: 'ch5.1',
      chapter: 'ch5',
      effect: 'calm',
      lines: [t('Preparando la salida')],
      next: ENDING_DISPATCH_TARGET,
    },
    {
      kind: 'dialogue',
      id: 'ch5.2',
      chapter: 'ch5',
      speaker: 'reno',
      lines: [t('Cubriendo la retirada')],
      onEnter: { reno_sacrificed: true },
      next: ENDING_DISPATCH_TARGET,
    },
    {
      kind: 'choice',
      id: 'ch4.9',
      chapter: 'ch4',
      prompt: t('Decide'),
      options: [
        {
          label: t('Aliarse'),
          next: ENDING_DISPATCH_TARGET,
          sets: { mutual_survival: true, trust_level: 2 },
        },
        {
          label: t('Sacrificio'),
          next: ENDING_DISPATCH_TARGET,
          sets: { reno_sacrificed: true },
        },
      ],
    },
    {
      kind: 'puzzle',
      id: 'ch2.9',
      chapter: 'ch2',
      puzzleId: 'route-1',
      prompt: t('Redirige la red'),
      instructions: t('Abre los relays'),
      hint: t('Empieza por la fuente'),
      onSuccess: { sets: { data_recovered: true, reno_down: true }, next: ENDING_DISPATCH_TARGET },
      onMistake: { sets: { alert_raised: true, damage_taken: true } },
      onSkip: { sets: { time_lost: true }, next: ENDING_DISPATCH_TARGET },
    },
  ];

  const fullGraph = buildGraph(chapterNodes, endings);
  const reducer = createNarrativeReducer(fullGraph);

  it.each(endingCases)(
    'resolves %s when advancing through the dispatch target and records completion',
    (endingId, flags) => {
      const start = { ...createInitialState(fullGraph, 'ch5.1'), flags };
      const next = reducer(start, { type: 'ADVANCE' });

      expect(next.currentNodeId).toBe(endingId);
      expect(next.reachedEndingId).toBe(endingId);
      expect(next.completed).toBe(true);
      expect(next.unlockedEndings).toEqual([endingId]);
      expect(next.chapter).toBe('ch5');
      expect(next.visitedNodeIds).toContain(endingId);
      expect(next.visitedNodeIds).not.toContain(ENDING_DISPATCH_TARGET);
      expect(next.history.map((entry) => entry.nodeId)).toEqual(['ch5.1', endingId]);
      expect(reducer(next, { type: 'ADVANCE' })).toBe(next);
    },
  );

  it('only evaluates endings when a transition uses the dispatch target', () => {
    const start = { ...createInitialState(fullGraph, 'ch5.0'), flags: ghostFlags };

    const mid = reducer(start, { type: 'ADVANCE' });
    expect(mid.currentNodeId).toBe('ch5.1');
    expect(mid.completed).toBe(false);
    expect(mid.reachedEndingId).toBeUndefined();

    const end = reducer(mid, { type: 'ADVANCE' });
    expect(end.currentNodeId).toBe('end-ghost');
    expect(end.completed).toBe(true);
  });

  it('resolves using flags applied by the chosen option', () => {
    const atChoice = createInitialState(fullGraph, 'ch4.9');

    expect(reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 0 }).currentNodeId).toBe(
      'end-ally',
    );
    expect(reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 1 }).currentNodeId).toBe(
      'end-martyr',
    );
  });

  it('applies option flags before resolving and honors priority', () => {
    const atChoice = {
      ...createInitialState(fullGraph, 'ch4.9'),
      flags: { reno_sacrificed: true },
    };

    const next = reducer(atChoice, { type: 'CHOOSE_OPTION', optionIndex: 0 });

    expect(next.currentNodeId).toBe('end-ally');
    expect(next.flags).toEqual({
      reno_sacrificed: true,
      mutual_survival: true,
      trust_level: 2,
    });
  });

  it('resolves using flags applied by onEnter before the dispatch target', () => {
    const start = createInitialState(fullGraph, 'ch5.2');
    const next = reducer(start, { type: 'ADVANCE' });

    expect(next.currentNodeId).toBe('end-martyr');
    expect(next.reachedEndingId).toBe('end-martyr');
  });

  it('resolves puzzle success and skip transitions with their flags', () => {
    const atPuzzle = createInitialState(fullGraph, 'ch2.9');

    expect(reducer(atPuzzle, { type: 'PUZZLE_SUCCEEDED' }).currentNodeId).toBe('end-extracted');

    const skipped = reducer({ ...atPuzzle, flags: { reno_sacrificed: true } }, {
      type: 'PUZZLE_SKIPPED',
    });
    expect(skipped.currentNodeId).toBe('end-martyr');
    expect(skipped.flags).toEqual({ reno_sacrificed: true, time_lost: true });
  });

  it('ignores puzzle mistake flags when resolving endings', () => {
    const start = { ...createInitialState(fullGraph, 'ch5.1'), flags: ghostFlags };
    const next = reducer(start, { type: 'ADVANCE' });

    expect(next.currentNodeId).toBe('end-ghost');
    expect(next.flags).toEqual(ghostFlags);
  });

  it('fails fast without mutating state when no ending conditions match', () => {
    const start = {
      ...createInitialState(fullGraph, 'ch5.1'),
      flags: { alert_raised: true, time_lost: true },
    };
    const snapshot = structuredClone(start);

    expect(() => reducer(start, { type: 'ADVANCE' })).toThrow(
      /No ending conditions matched the current flags/,
    );
    expect(start).toEqual(snapshot);
  });
});
