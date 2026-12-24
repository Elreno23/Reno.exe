import { describe, expect, it } from 'vitest';
import type { LocalizedText, MediaAsset } from '@/types/content';
import type {
  Condition,
  EndingNode,
  FlagSets,
  NarrativeNode,
} from '@/types/narrative';
import { NARRATIVE_ENDINGS } from './endings';
import {
  FLAG_DEFINITIONS,
  PUZZLE_CONSEQUENCE_FLAGS,
  getFlagDefinition,
  isNarrativeFlag,
  isPuzzleConsequenceFlag,
  isValidFlagValue,
} from './flags';
import {
  validateChapterNodes,
  validateEndingNodes,
  validateNarrativeData,
} from './validation';

const t = (es: string): LocalizedText => ({ es, en: `${es} EN` });

const CANONICAL_ENDING_IDS = ['end-ally', 'end-martyr', 'end-extracted', 'end-ghost'];

const media: MediaAsset = {
  kind: 'video',
  src: '/cinematics/test.mp4',
  poster: '/cinematics/test.svg',
  alt: t('Escena'),
};

function createValidChapter(): NarrativeNode[] {
  return [
    {
      kind: 'dialogue',
      id: 'ch1.1',
      chapter: 'ch1',
      speaker: 'reno',
      lines: [t('Inicio')],
      onEnter: {
        identity_honest: true,
        trust_level: 2,
        risk_taken: true,
        data_recovered: true,
        reno_down: true,
        mutual_survival: true,
        reno_sacrificed: true,
        extraction_failed: true,
        skynet_aware: true,
      },
      next: 'ch1.2',
    },
    {
      kind: 'choice',
      id: 'ch1.2',
      chapter: 'ch1',
      prompt: t('¿Quién eres?'),
      options: [
        { label: t('Desarrollador'), next: 'ch1.3', sets: { trust_level: 2 } },
        {
          label: t('Confianza'),
          next: 'ch1.3',
          conditions: [{ flag: 'identity_honest', equals: true }],
        },
        {
          label: t('Riesgo'),
          next: 'ch1.3',
          conditions: [{ flag: 'risk_taken', equals: true }],
        },
      ],
    },
    {
      kind: 'puzzle',
      id: 'ch1.3',
      chapter: 'ch1',
      puzzleId: 'circuit-1',
      prompt: t('Repara el circuito'),
      instructions: t('Conecta los nodos'),
      hint: t('Empieza por la izquierda'),
      onSuccess: { sets: { data_recovered: true }, next: 'ch1.4' },
      onMistake: { sets: { alert_raised: true, damage_taken: true } },
      onSkip: { sets: { time_lost: true }, next: 'ch1.4' },
    },
    {
      kind: 'scene',
      id: 'ch1.4',
      chapter: 'ch1',
      effect: 'skynet',
      lines: [t('SKYNET rastrea')],
      next: 'ch1.5',
    },
    {
      kind: 'cinematic',
      id: 'ch1.5',
      chapter: 'ch1',
      media,
      caption: t('El puente'),
      fallbackLines: [t('Sin señal')],
      next: 'ch1.6',
    },
    {
      kind: 'dialogue',
      id: 'ch1.6',
      chapter: 'ch1',
      speaker: 'reno',
      lines: [t('Final del capítulo')],
      next: 'end-ghost',
    },
  ];
}

function createValidEndings(): EndingNode[] {
  return structuredClone(NARRATIVE_ENDINGS);
}

function getChapterNode(
  chapters: NarrativeNode[],
  nodeId: string,
): Exclude<NarrativeNode, EndingNode> {
  const node = chapters.find((candidate) => candidate.id === nodeId);
  if (!node || node.kind === 'ending') throw new Error(`Missing fixture node: ${nodeId}`);
  return node;
}

describe('narrative flag catalog', () => {
  it('classifies narrative and puzzle consequence flags', () => {
    expect(
      FLAG_DEFINITIONS.filter((definition) => definition.classification === 'narrative').map(
        (definition) => definition.name,
      ),
    ).toEqual([
      'identity_honest',
      'trust_level',
      'risk_taken',
      'data_recovered',
      'reno_down',
      'mutual_survival',
      'reno_sacrificed',
      'extraction_failed',
      'skynet_aware',
    ]);
    expect(PUZZLE_CONSEQUENCE_FLAGS).toEqual(['alert_raised', 'damage_taken', 'time_lost']);
    for (const flag of PUZZLE_CONSEQUENCE_FLAGS) {
      expect(isPuzzleConsequenceFlag(flag)).toBe(true);
      expect(isNarrativeFlag(flag)).toBe(false);
    }
    expect(isNarrativeFlag('trust_level')).toBe(true);
    expect(isPuzzleConsequenceFlag('trust_level')).toBe(false);
    expect(getFlagDefinition('unknown')).toBeUndefined();
  });

  it('validates boolean flags and bounded integer flags', () => {
    expect(isValidFlagValue('identity_honest', true)).toBe(true);
    expect(isValidFlagValue('identity_honest', false)).toBe(true);
    expect(isValidFlagValue('identity_honest', 1)).toBe(false);
    expect(isValidFlagValue('identity_honest', 'true')).toBe(false);

    for (const value of [0, 1, 2]) {
      expect(isValidFlagValue('trust_level', value)).toBe(true);
    }
    for (const value of [-1, 3, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '2', null]) {
      expect(isValidFlagValue('trust_level', value)).toBe(false);
    }
  });
});

describe('validateChapterNodes and validateEndingNodes', () => {
  it('accepts the valid chapter and endings fixtures', () => {
    expect(validateChapterNodes(createValidChapter())).toEqual([]);
    expect(validateEndingNodes(createValidEndings())).toEqual([]);
  });

  it('reports duplicate node ids', () => {
    const chapters = createValidChapter();
    chapters.push(structuredClone(chapters[0]));

    expect(validateChapterNodes(chapters)).toContainEqual({
      code: 'duplicate-node-id',
      nodeId: 'ch1.1',
    });

    const endings = createValidEndings();
    endings.push(structuredClone(endings[0]));
    expect(validateEndingNodes(endings)).toContainEqual({
      code: 'duplicate-node-id',
      nodeId: 'end-ally',
    });
  });

  it('reports invalid chapter and ending id formats', () => {
    const chapters = createValidChapter();
    getChapterNode(chapters, 'ch1.1').id = 'bad-id';
    expect(validateChapterNodes(chapters)).toContainEqual({
      code: 'invalid-chapter-node-id',
      nodeId: 'bad-id',
    });

    const endings = createValidEndings();
    endings[0].id = 'end_ally';
    expect(validateEndingNodes(endings)).toContainEqual({
      code: 'invalid-ending-id',
      nodeId: 'end_ally',
    });
  });

  it('reports chapter ids that do not match the node id', () => {
    const chapters = createValidChapter();
    getChapterNode(chapters, 'ch1.1').chapter = 'ch2';

    expect(validateChapterNodes(chapters)).toEqual([
      { code: 'chapter-mismatch', nodeId: 'ch1.1' },
    ]);
  });

  it('reports ending nodes placed inside chapter files', () => {
    const chapters = createValidChapter();
    chapters.push({
      kind: 'ending',
      id: 'end-preview',
      title: t('Provisional'),
      epilogue: [t('Fin provisional')],
    });

    expect(validateChapterNodes(chapters)).toEqual([
      { code: 'ending-in-chapters', nodeId: 'end-preview' },
    ]);
  });

  it('reports invalid localized text in every chapter field', () => {
    const chapters = createValidChapter();

    const dialogue = getChapterNode(chapters, 'ch1.1');
    if (dialogue.kind === 'dialogue') dialogue.lines[0].es = '   ';

    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') {
      choice.prompt.en = '';
      choice.options[1].label.es = '';
    }

    const puzzle = getChapterNode(chapters, 'ch1.3');
    if (puzzle.kind === 'puzzle') {
      puzzle.prompt.en = '';
      puzzle.instructions.es = '';
      puzzle.hint.en = '';
    }

    const scene = getChapterNode(chapters, 'ch1.4');
    if (scene.kind === 'scene') scene.lines = [];

    const cinematic = getChapterNode(chapters, 'ch1.5');
    if (cinematic.kind === 'cinematic') {
      cinematic.caption = { es: '', en: '' };
      cinematic.fallbackLines = [];
    }

    const issues = validateChapterNodes(chapters);
    const expected = [
      ['ch1.1', 'lines[0]'],
      ['ch1.2', 'prompt'],
      ['ch1.2', 'options[1].label'],
      ['ch1.3', 'prompt'],
      ['ch1.3', 'instructions'],
      ['ch1.3', 'hint'],
      ['ch1.4', 'lines'],
      ['ch1.5', 'caption'],
      ['ch1.5', 'fallbackLines'],
    ];

    for (const [nodeId, field] of expected) {
      expect(issues).toContainEqual({ code: 'invalid-localized-text', nodeId, field });
    }
  });

  it('reports invalid localized text in endings', () => {
    const endings = createValidEndings();
    endings[0].title = { es: '', en: 'ALLY' };
    endings[0].epilogue = [];
    endings[1].epilogue = [{ es: 'Epílogo', en: ' ' }];

    const issues = validateEndingNodes(endings);
    expect(issues).toContainEqual({
      code: 'invalid-localized-text',
      nodeId: 'end-ally',
      field: 'title',
    });
    expect(issues).toContainEqual({
      code: 'invalid-localized-text',
      nodeId: 'end-ally',
      field: 'epilogue',
    });
    expect(issues).toContainEqual({
      code: 'invalid-localized-text',
      nodeId: 'end-martyr',
      field: 'epilogue[0]',
    });
  });

  it('reports malformed media assets in cinematic nodes', () => {
    const chapters = createValidChapter();
    const cinematic = getChapterNode(chapters, 'ch1.5');
    if (cinematic.kind === 'cinematic') {
      cinematic.media = {
        kind: 'gif' as MediaAsset['kind'],
        src: '   ',
        poster: '',
        alt: { es: '', en: 'Escena' },
      };
    }

    expect(validateChapterNodes(chapters)).toEqual([
      { code: 'invalid-media-asset', nodeId: 'ch1.5', field: 'media.kind' },
      { code: 'invalid-media-asset', nodeId: 'ch1.5', field: 'media.src' },
      { code: 'invalid-media-asset', nodeId: 'ch1.5', field: 'media.poster' },
      { code: 'invalid-media-asset', nodeId: 'ch1.5', field: 'media.alt' },
    ]);

    const missing = createValidChapter();
    const missingCinematic = getChapterNode(missing, 'ch1.5');
    if (missingCinematic.kind === 'cinematic') {
      missingCinematic.media = null as unknown as MediaAsset;
    }

    expect(validateChapterNodes(missing)).toEqual([
      { code: 'invalid-media-asset', nodeId: 'ch1.5', field: 'media' },
    ]);
  });

  it('reports empty choice options separately from missing unconditional options', () => {
    const chapters = createValidChapter();
    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') choice.options = [];

    const issues = validateChapterNodes(chapters);
    expect(issues).toEqual([{ code: 'empty-choice-options', nodeId: 'ch1.2' }]);
  });

  it('requires at least one unconditional option in every choice node', () => {
    const chapters = createValidChapter();
    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') {
      for (const option of choice.options) {
        option.conditions = [{ flag: 'identity_honest', equals: true }];
      }
    }

    expect(validateChapterNodes(chapters)).toEqual([
      { code: 'choice-without-unconditional-option', nodeId: 'ch1.2' },
    ]);
  });

  it('reports malformed conditions', () => {
    const chapters = createValidChapter();
    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') {
      choice.options[0].conditions = [
        null as unknown as Condition,
        { flag: 'trust_level', equals: { nested: true } as unknown as number },
      ];
    }

    const issues = validateChapterNodes(chapters);
    expect(issues).toContainEqual({
      code: 'invalid-condition',
      nodeId: 'ch1.2',
      field: 'options[0].conditions[0]',
    });
    expect(issues).toContainEqual({
      code: 'invalid-condition',
      nodeId: 'ch1.2',
      field: 'options[0].conditions[1]',
    });
  });

  it('reports unknown flags in sets and conditions', () => {
    const chapters = createValidChapter();
    const finalDialogue = getChapterNode(chapters, 'ch1.6');
    if (finalDialogue.kind === 'dialogue') finalDialogue.onEnter = { mystery: true };

    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') {
      choice.options[0].conditions = [{ flag: 'other_mystery', equals: true }];
    }

    const issues = validateChapterNodes(chapters);
    expect(issues).toContainEqual({
      code: 'unknown-flag',
      nodeId: 'ch1.6',
      flag: 'mystery',
    });
    expect(issues).toContainEqual({
      code: 'unknown-flag',
      nodeId: 'ch1.2',
      flag: 'other_mystery',
    });
  });

  it('reports invalid flag values in sets and conditions', () => {
    const chapters = createValidChapter();
    const start = getChapterNode(chapters, 'ch1.1');
    if (start.kind === 'dialogue') {
      start.onEnter = {
        ...start.onEnter,
        data_recovered: 'yes',
        trust_level: 3,
      };
    }

    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') {
      choice.options[2].conditions = [{ flag: 'risk_taken', equals: 1 }];
    }

    const issues = validateChapterNodes(chapters);
    expect(issues).toContainEqual({
      code: 'invalid-flag-value',
      nodeId: 'ch1.1',
      flag: 'data_recovered',
    });
    expect(issues).toContainEqual({
      code: 'invalid-flag-value',
      nodeId: 'ch1.1',
      flag: 'trust_level',
    });
    expect(issues).toContainEqual({
      code: 'invalid-flag-value',
      nodeId: 'ch1.2',
      flag: 'risk_taken',
    });
  });

  it('reports malformed flag sets objects', () => {
    const chapters = createValidChapter();
    const start = getChapterNode(chapters, 'ch1.1');
    if (start.kind === 'dialogue') {
      start.onEnter = [] as unknown as FlagSets;
    }

    expect(validateChapterNodes(chapters)).toEqual([
      { code: 'invalid-flag-sets', nodeId: 'ch1.1', field: 'onEnter' },
    ]);
  });

  it('reports invalid and unknown puzzle references', () => {
    const missing = createValidChapter();
    const missingPuzzle = getChapterNode(missing, 'ch1.3');
    if (missingPuzzle.kind === 'puzzle') {
      missingPuzzle.puzzleId = 'missing-puzzle';
    }
    expect(validateChapterNodes(missing)).toEqual([
      { code: 'unknown-puzzle', nodeId: 'ch1.3', puzzleId: 'missing-puzzle' },
    ]);

    const blank = createValidChapter();
    const blankPuzzle = getChapterNode(blank, 'ch1.3');
    if (blankPuzzle.kind === 'puzzle') {
      blankPuzzle.puzzleId = '   ';
    }
    expect(validateChapterNodes(blank)).toEqual([
      { code: 'invalid-puzzle-id', nodeId: 'ch1.3', field: 'puzzleId' },
    ]);
  });

  it('requires non-empty conditions on endings', () => {
    const endings = createValidEndings();
    delete endings[0].conditions;
    endings[1].conditions = [];

    const issues = validateEndingNodes(endings);
    expect(issues).toEqual([
      { code: 'missing-ending-conditions', nodeId: 'end-ally' },
      { code: 'missing-ending-conditions', nodeId: 'end-martyr' },
    ]);
  });

  it('reports puzzle consequence flags used in ending conditions', () => {
    const endings = createValidEndings();
    endings[0].conditions?.push({ flag: 'alert_raised', equals: true });

    expect(validateEndingNodes(endings)).toEqual([
      {
        code: 'puzzle-flag-in-ending-condition',
        nodeId: 'end-ally',
        flag: 'alert_raised',
      },
    ]);
  });
});

describe('validateNarrativeData', () => {
  const canonicalOptions = {
    canonicalEndingIds: CANONICAL_ENDING_IDS,
    checkFlagClosure: true,
  };

  it('accepts the complete valid data fixture with flag closure enabled', () => {
    expect(
      validateNarrativeData([createValidChapter()], createValidEndings(), canonicalOptions),
    ).toEqual([]);
  });

  it('exempts puzzle consequence flags from being conditioned somewhere', () => {
    expect(
      validateNarrativeData([createValidChapter()], createValidEndings(), canonicalOptions),
    ).toEqual([]);
  });

  it('reports narrative flags that are set but never conditioned', () => {
    const chapters = createValidChapter();
    const choice = getChapterNode(chapters, 'ch1.2');
    if (choice.kind === 'choice') {
      choice.options[1].conditions = undefined;
      choice.options[2].conditions = undefined;
    }

    const issues = validateNarrativeData([chapters], createValidEndings(), canonicalOptions);
    expect(issues).toContainEqual({ code: 'flag-never-conditioned', flag: 'identity_honest' });
    expect(issues).toContainEqual({ code: 'flag-never-conditioned', flag: 'risk_taken' });
  });

  it('reports conditioned flags that are never set', () => {
    const chapters = createValidChapter();
    const start = getChapterNode(chapters, 'ch1.1');
    if (start.kind === 'dialogue') {
      start.onEnter = { ...start.onEnter };
      delete start.onEnter.skynet_aware;
    }

    const issues = validateNarrativeData([chapters], createValidEndings(), canonicalOptions);
    expect(issues).toContainEqual({ code: 'flag-never-set', flag: 'skynet_aware' });
  });

  it('skips flag closure checks when requested', () => {
    const chapters = createValidChapter();
    const start = getChapterNode(chapters, 'ch1.1');
    if (start.kind === 'dialogue') {
      start.onEnter = { identity_honest: true };
    }

    expect(
      validateNarrativeData([chapters], createValidEndings(), {
        canonicalEndingIds: CANONICAL_ENDING_IDS,
        checkFlagClosure: false,
      }),
    ).toEqual([]);
  });

  it('reports missing canonical endings', () => {
    const endings = createValidEndings().filter((ending) => ending.id !== 'end-ghost');

    const issues = validateNarrativeData([createValidChapter()], endings, {
      canonicalEndingIds: CANONICAL_ENDING_IDS,
      checkFlagClosure: false,
    });
    expect(issues).toEqual([{ code: 'missing-canonical-ending', nodeId: 'end-ghost' }]);
  });

  it('checks duplicate ids across chapters and endings in one pass', () => {
    const endings = createValidEndings();
    endings[0].id = 'ch1.1';

    expect(
      validateNarrativeData([createValidChapter()], endings, {
        checkFlagClosure: false,
      }),
    ).toContainEqual({ code: 'duplicate-node-id', nodeId: 'ch1.1' });
  });
});
