import { describe, expect, it } from 'vitest';
import { ch1 } from './chapters/ch1';
import { NARRATIVE_ENDINGS } from './endings';
import {
  validateChapterNodes,
  validateEndingNodes,
  validateNarrativeData,
} from './validation';

const CANONICAL_ENDING_IDS = ['end-ally', 'end-martyr', 'end-extracted', 'end-ghost'];

describe('narrative data consistency', () => {
  it('keeps the four canonical endings valid', () => {
    expect(validateEndingNodes(NARRATIVE_ENDINGS)).toEqual([]);
  });

  it('reports only the known end-preview placement in the provisional ch1', () => {
    expect(validateChapterNodes(ch1)).toEqual([
      { code: 'ending-in-chapters', nodeId: 'end-preview' },
    ]);
  });

  it('reports only the known provisional debt in the full real data set', () => {
    expect(
      validateNarrativeData([ch1], NARRATIVE_ENDINGS, {
        canonicalEndingIds: CANONICAL_ENDING_IDS,
        checkFlagClosure: false,
      }),
    ).toEqual([{ code: 'ending-in-chapters', nodeId: 'end-preview' }]);
  });
});
