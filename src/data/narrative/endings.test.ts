import { describe, expect, it } from 'vitest';
import { ENDING_DISPATCH_TARGET, resolveEnding } from '@/engine/endings';
import { buildGraph } from '@/engine/graph';
import type { NarrativeFlags } from '@/types/narrative';
import { NARRATIVE_ENDINGS } from './endings';
import {
  isNarrativeFlag,
  isPuzzleConsequenceFlag,
  isValidFlagValue,
} from './flags';
import { NARRATIVE_GRAPH } from './index';

const CANONICAL_IDS = ['end-ally', 'end-martyr', 'end-extracted', 'end-ghost'];

const FINAL_GRAPH = buildGraph(NARRATIVE_ENDINGS);

const minimalFlags: Record<string, NarrativeFlags> = {
  'end-ally': { mutual_survival: true, trust_level: 2 },
  'end-martyr': { reno_sacrificed: true },
  'end-extracted': { data_recovered: true, reno_down: true },
  'end-ghost': { extraction_failed: true, skynet_aware: true },
};

describe('NARRATIVE_ENDINGS', () => {
  it('defines the four canonical endings in priority order', () => {
    expect(NARRATIVE_ENDINGS.map((ending) => ending.id)).toEqual(CANONICAL_IDS);
  });

  it('matches the approved condition table', () => {
    const byId = Object.fromEntries(NARRATIVE_ENDINGS.map((ending) => [ending.id, ending]));

    expect(byId['end-ally']?.conditions).toEqual([
      { flag: 'mutual_survival', equals: true },
      { flag: 'trust_level', equals: 2 },
    ]);
    expect(byId['end-martyr']?.conditions).toEqual([
      { flag: 'reno_sacrificed', equals: true },
    ]);
    expect(byId['end-extracted']?.conditions).toEqual([
      { flag: 'data_recovered', equals: true },
      { flag: 'reno_down', equals: true },
    ]);
    expect(byId['end-ghost']?.conditions).toEqual([
      { flag: 'extraction_failed', equals: true },
      { flag: 'skynet_aware', equals: true },
    ]);
  });

  it('only references documented narrative flags and never puzzle consequence flags', () => {
    for (const ending of NARRATIVE_ENDINGS) {
      expect(ending.conditions?.length).toBeGreaterThan(0);
      for (const condition of ending.conditions ?? []) {
        expect(isNarrativeFlag(condition.flag)).toBe(true);
        expect(isPuzzleConsequenceFlag(condition.flag)).toBe(false);
        if (condition.equals !== undefined) {
          expect(isValidFlagValue(condition.flag, condition.equals)).toBe(true);
        }
      }
    }
  });

  it('is reachable through the resolver for every canonical ending', () => {
    for (const id of CANONICAL_IDS) {
      expect(resolveEnding(FINAL_GRAPH, minimalFlags[id] ?? {})).toBe(id);
    }
  });

  it('applies the approved priority ALLY > MARTYR > EXTRACTED > GHOST', () => {
    const allFlags: NarrativeFlags = Object.assign({}, ...Object.values(minimalFlags));

    expect(resolveEnding(FINAL_GRAPH, allFlags)).toBe('end-ally');
    expect(
      resolveEnding(FINAL_GRAPH, { ...minimalFlags['end-martyr'], ...minimalFlags['end-extracted'] }),
    ).toBe('end-martyr');
    expect(
      resolveEnding(FINAL_GRAPH, { ...minimalFlags['end-extracted'], ...minimalFlags['end-ghost'] }),
    ).toBe('end-extracted');
    expect(resolveEnding(FINAL_GRAPH, {})).toBeNull();
  });

  it('provides localized titles and epilogues', () => {
    for (const ending of NARRATIVE_ENDINGS) {
      expect(ending.title.es.trim().length).toBeGreaterThan(0);
      expect(ending.title.en.trim().length).toBeGreaterThan(0);
      expect(ending.epilogue.length).toBeGreaterThan(0);
      for (const line of ending.epilogue) {
        expect(line.es.trim().length).toBeGreaterThan(0);
        expect(line.en.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('is registered in the application narrative graph', () => {
    for (const id of CANONICAL_IDS) {
      const node = NARRATIVE_GRAPH.nodes[id];
      expect(node?.kind).toBe('ending');
    }
    expect(NARRATIVE_GRAPH.order.at(-1)).toBe('end-ghost');
  });

  it('does not treat the dispatch target as a graph node', () => {
    expect(NARRATIVE_GRAPH.nodes[ENDING_DISPATCH_TARGET]).toBeUndefined();
  });
});
