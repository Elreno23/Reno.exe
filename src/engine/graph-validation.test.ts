import { describe, expect, it } from 'vitest';
import type { LocalizedText, MediaAsset } from '@/types/content';
import type { EndingNode, NarrativeNode } from '@/types/narrative';
import { ENDING_DISPATCH_TARGET } from './endings';
import { buildGraph } from './graph';
import {
  validateNarrativeGraph,
  type NarrativeGraphValidationOptions,
} from './graph-validation';

const t = (es: string): LocalizedText => ({ es, en: es });

const media: MediaAsset = {
  kind: 'video',
  src: '/cinematics/test.mp4',
  poster: '/cinematics/test.svg',
  alt: t('Escena'),
};

const BASE_CHAPTERS: NarrativeNode[] = [
  {
    kind: 'dialogue',
    id: 'ch1.1',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Inicio')],
    next: 'ch1.2',
  },
  {
    kind: 'choice',
    id: 'ch1.2',
    chapter: 'ch1',
    prompt: t('¿Quién eres?'),
    options: [
      { label: t('Desarrollador'), next: 'ch1.3', sets: { identity_honest: true } },
      { label: t('Silencio'), next: 'ch1.3' },
      {
        label: t('Confianza'),
        next: 'ch1.3',
        conditions: [{ flag: 'trust_level', equals: 2 }],
      },
    ],
  },
  {
    kind: 'scene',
    id: 'ch1.3',
    chapter: 'ch1',
    effect: 'calm',
    lines: [t('La terminal despierta')],
    next: 'ch1.4',
  },
  {
    kind: 'puzzle',
    id: 'ch1.4',
    chapter: 'ch1',
    puzzleId: 'circuit-1',
    prompt: t('Repara el circuito'),
    instructions: t('Conecta los nodos'),
    hint: t('Empieza por la izquierda'),
    onSuccess: { sets: { data_recovered: true }, next: 'ch2.1' },
    onMistake: { sets: { alert_raised: true } },
    onSkip: { sets: { time_lost: true }, next: 'ch2.1' },
  },
  {
    kind: 'dialogue',
    id: 'ch2.1',
    chapter: 'ch2',
    speaker: 'reno',
    lines: [t('Siguiente capítulo')],
    next: 'ch3.1',
  },
  {
    kind: 'scene',
    id: 'ch3.1',
    chapter: 'ch3',
    effect: 'skynet',
    lines: [t('SKYNET rastrea')],
    next: 'ch4.1',
  },
  {
    kind: 'choice',
    id: 'ch4.1',
    chapter: 'ch4',
    prompt: t('Decide'),
    options: [
      { label: t('Aliarse'), next: 'ch4.2', sets: { mutual_survival: true } },
      { label: t('Sacrificio'), next: 'ch4.2', sets: { reno_sacrificed: true } },
    ],
  },
  {
    kind: 'cinematic',
    id: 'ch4.2',
    chapter: 'ch4',
    media,
    caption: t('El puente'),
    fallbackLines: [t('Sin señal')],
    next: 'ch5.1',
  },
  {
    kind: 'scene',
    id: 'ch5.1',
    chapter: 'ch5',
    effect: 'calm',
    lines: [t('Resolución')],
    next: ENDING_DISPATCH_TARGET,
  },
];

const BASE_ENDINGS: EndingNode[] = [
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

const BASE_OPTIONS: NarrativeGraphValidationOptions = {
  entryNodeId: 'ch1.1',
  resolutionTarget: ENDING_DISPATCH_TARGET,
  resolutionChapter: 'ch5',
  prohibitedEndingFlags: ['alert_raised', 'damage_taken', 'time_lost'],
};

function cloneChapters(): NarrativeNode[] {
  return structuredClone(BASE_CHAPTERS);
}

function cloneEndings(): EndingNode[] {
  return structuredClone(BASE_ENDINGS);
}

function validate(
  chapters: NarrativeNode[] = cloneChapters(),
  endings: EndingNode[] = cloneEndings(),
  options: Partial<NarrativeGraphValidationOptions> = {},
) {
  return validateNarrativeGraph(buildGraph(chapters, endings), {
    ...BASE_OPTIONS,
    ...options,
  });
}

function getChapterNode(chapters: NarrativeNode[], nodeId: string): NarrativeNode {
  const node = chapters.find((candidate) => candidate.id === nodeId);
  if (!node) throw new Error(`Missing fixture node: ${nodeId}`);
  return node;
}

describe('validateNarrativeGraph', () => {
  it('accepts a complete valid story fixture', () => {
    expect(validate()).toEqual([]);
  });

  it('accepts a choice with gated options as long as one option is unconditional', () => {
    expect(validate()).toEqual([]);
  });

  it('reports a missing entry node without flooding unreachable diagnostics', () => {
    expect(validate(cloneChapters(), cloneEndings(), { entryNodeId: 'ch9.9' })).toEqual([
      { code: 'missing-entry', nodeId: 'ch9.9' },
    ]);
  });

  it.each([
    [
      'dialogue next',
      'ch2.1',
      (chapters: NarrativeNode[]) => {
        const node = getChapterNode(chapters, 'ch2.1');
        if (node.kind === 'dialogue') node.next = 'missing';
      },
    ],
    [
      'scene next',
      'ch1.3',
      (chapters: NarrativeNode[]) => {
        const node = getChapterNode(chapters, 'ch1.3');
        if (node.kind === 'scene') node.next = 'missing';
      },
    ],
    [
      'cinematic next',
      'ch4.2',
      (chapters: NarrativeNode[]) => {
        const node = getChapterNode(chapters, 'ch4.2');
        if (node.kind === 'cinematic') node.next = 'missing';
      },
    ],
    [
      'choice option next',
      'ch1.2',
      (chapters: NarrativeNode[]) => {
        const node = getChapterNode(chapters, 'ch1.2');
        if (node.kind === 'choice') node.options[0].next = 'missing';
      },
    ],
    [
      'puzzle onSuccess next',
      'ch1.4',
      (chapters: NarrativeNode[]) => {
        const node = getChapterNode(chapters, 'ch1.4');
        if (node.kind === 'puzzle') node.onSuccess.next = 'missing';
      },
    ],
    [
      'puzzle onSkip next',
      'ch1.4',
      (chapters: NarrativeNode[]) => {
        const node = getChapterNode(chapters, 'ch1.4');
        if (node.kind === 'puzzle') node.onSkip.next = 'missing';
      },
    ],
  ])('reports dangling targets for %s', (_label, nodeId, mutate) => {
    const chapters = cloneChapters();
    mutate(chapters);

    expect(validate(chapters)).toContainEqual({
      code: 'dangling-target',
      nodeId,
      targetId: 'missing',
    });
  });

  it('treats the dispatch target as dangling until it is configured', () => {
    expect(validate(cloneChapters(), cloneEndings(), { resolutionTarget: undefined })).toContainEqual(
      {
        code: 'dangling-target',
        nodeId: 'ch5.1',
        targetId: ENDING_DISPATCH_TARGET,
      },
    );
  });

  it('reports nodes unreachable from the entry', () => {
    const chapters = cloneChapters();
    chapters.push({
      kind: 'dialogue',
      id: 'ch6.1',
      chapter: 'ch6',
      speaker: 'reno',
      lines: [t('Isla')],
      next: 'ch1.1',
    });

    expect(validate(chapters)).toEqual([{ code: 'unreachable-node', nodeId: 'ch6.1' }]);
  });

  it('reports non-ending nodes that cannot reach any ending', () => {
    const chapters = cloneChapters();
    const origin = getChapterNode(chapters, 'ch1.2');
    if (origin.kind === 'choice') {
      origin.options.push({ label: t('Callejón'), next: 'ch5.2' });
    }
    chapters.push({
      kind: 'choice',
      id: 'ch5.2',
      chapter: 'ch5',
      prompt: t('Sin salida'),
      options: [],
    });

    const issues = validate(chapters);
    expect(issues).toContainEqual({ code: 'empty-choice-options', nodeId: 'ch5.2' });
    expect(issues).toContainEqual({ code: 'dead-end-node', nodeId: 'ch5.2' });
    expect(issues).not.toContainEqual({
      code: 'choice-without-unconditional-option',
      nodeId: 'ch5.2',
    });
  });

  it('reports cycles between nodes', () => {
    const chapters = cloneChapters();
    const origin = getChapterNode(chapters, 'ch1.2');
    if (origin.kind === 'choice') origin.options[0].next = 'ch1.1';

    expect(validate(chapters)).toEqual([
      { code: 'cycle', nodeId: 'ch1.1', cycle: ['ch1.1', 'ch1.2'] },
    ]);
  });

  it('reports self-loop cycles', () => {
    const chapters = cloneChapters();
    const origin = getChapterNode(chapters, 'ch4.1');
    if (origin.kind === 'choice') origin.options[0].next = 'ch4.1';

    expect(validate(chapters)).toEqual([
      { code: 'cycle', nodeId: 'ch4.1', cycle: ['ch4.1'] },
    ]);
  });

  it('reports empty choice options', () => {
    const chapters = cloneChapters();
    const choice = getChapterNode(chapters, 'ch4.1');
    if (choice.kind === 'choice') choice.options = [];

    const issues = validate(chapters);
    expect(issues).toContainEqual({ code: 'empty-choice-options', nodeId: 'ch4.1' });
    expect(issues).not.toContainEqual({
      code: 'choice-without-unconditional-option',
      nodeId: 'ch4.1',
    });
  });

  it('requires at least one unconditional option in every choice node', () => {
    const chapters = cloneChapters();
    const choice = getChapterNode(chapters, 'ch4.1');
    if (choice.kind === 'choice') {
      for (const option of choice.options) {
        option.conditions = [{ flag: 'trust_level', equals: 2 }];
      }
    }

    expect(validate(chapters)).toEqual([
      { code: 'choice-without-unconditional-option', nodeId: 'ch4.1' },
    ]);
  });

  it('requires conditions on every ending node', () => {
    const endings = cloneEndings();
    const ally = endings[0];
    delete ally.conditions;

    const issues = validate(cloneChapters(), endings);
    expect(issues).toContainEqual({ code: 'missing-ending-conditions', nodeId: 'end-ally' });
    expect(issues).toContainEqual({ code: 'unreachable-node', nodeId: 'end-ally' });
  });

  it('reports prohibited flags in ending conditions', () => {
    const endings = cloneEndings();
    endings[0].conditions?.push({ flag: 'alert_raised', equals: true });

    expect(validate(cloneChapters(), endings)).toEqual([
      { code: 'prohibited-ending-flag', nodeId: 'end-ally', flag: 'alert_raised' },
    ]);
  });

  it('reports a missing resolution target edge', () => {
    const chapters = cloneChapters();
    const resolution = getChapterNode(chapters, 'ch5.1');
    if (resolution.kind === 'scene') resolution.next = 'end-ghost';

    const issues = validate(chapters);
    expect(issues).toContainEqual({ code: 'resolution-target-missing' });
  });

  it('reports multiple resolution target edges', () => {
    const chapters = cloneChapters();
    const cinematic = getChapterNode(chapters, 'ch4.2');
    if (cinematic.kind === 'cinematic') cinematic.next = ENDING_DISPATCH_TARGET;

    const issues = validate(chapters);
    expect(issues).toContainEqual({ code: 'resolution-target-multiple' });
  });

  it('requires the resolution target edge to come from an advanceable node', () => {
    const chapters = cloneChapters();
    const index = chapters.findIndex((node) => node.id === 'ch5.1');
    chapters[index] = {
      kind: 'choice',
      id: 'ch5.1',
      chapter: 'ch5',
      prompt: t('Resolver'),
      options: [{ label: t('Continuar'), next: ENDING_DISPATCH_TARGET }],
    };

    expect(validate(chapters)).toEqual([
      { code: 'resolution-target-wrong-node', nodeId: 'ch5.1' },
    ]);
  });

  it('requires the resolution target edge to belong to the resolution chapter', () => {
    const chapters = cloneChapters();
    const resolution = getChapterNode(chapters, 'ch5.1');
    if (resolution.kind === 'scene') resolution.chapter = 'ch4';

    expect(validate(chapters)).toEqual([
      { code: 'resolution-target-wrong-chapter', nodeId: 'ch5.1' },
    ]);
  });
});
