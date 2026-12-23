import { describe, expect, it, vi } from 'vitest';
import { NARRATIVE_STATE_VERSION, type NarrativeState } from '@/types/narrative';
import {
  clearNarrativeState,
  loadNarrativeState,
  saveNarrativeState,
  type StorageLike,
} from './persistence';

type MemoryStorage = StorageLike & { raw: Map<string, string> };

function createMemoryStorage(): MemoryStorage {
  const raw = new Map<string, string>();
  return {
    raw,
    getItem: (key) => raw.get(key) ?? null,
    setItem: (key, value) => {
      raw.set(key, value);
    },
    removeItem: (key) => {
      raw.delete(key);
    },
  };
}

const sampleState: NarrativeState = {
  version: NARRATIVE_STATE_VERSION,
  currentNodeId: 'ch1.2',
  chapter: 'ch1',
  flags: { identity_honest: true, trust_level: 1 },
  visitedNodeIds: ['ch1.1', 'ch1.2'],
  history: [
    { nodeId: 'ch1.1', at: 1000 },
    { nodeId: 'ch1.2', at: 2000 },
  ],
  unlockedEndings: [],
  completed: false,
};

const completedState: NarrativeState = {
  version: NARRATIVE_STATE_VERSION,
  currentNodeId: 'end-ghost',
  chapter: 'ch5',
  flags: { identity_honest: true, trust_level: 2, route: 'left' },
  visitedNodeIds: ['ch1.1', 'ch5.1', 'end-ghost'],
  history: [
    { nodeId: 'ch5.1', chosenLabel: '[8]', at: 1000 },
    { nodeId: 'end-ghost', at: 2000 },
  ],
  reachedEndingId: 'end-ghost',
  unlockedEndings: ['end-ghost'],
  completed: true,
};

const STORAGE_KEY = 'reno-exe:narrative';

describe('narrative persistence', () => {
  it('round-trips a valid state', () => {
    const storage = createMemoryStorage();

    expect(saveNarrativeState(sampleState, storage)).toBe(true);
    expect(loadNarrativeState(storage)).toEqual(sampleState);
    expect(storage.raw.has(STORAGE_KEY)).toBe(true);
  });

  it('round-trips a completed state with primitive string flags and history labels', () => {
    const storage = createMemoryStorage();

    expect(saveNarrativeState(completedState, storage)).toBe(true);
    expect(loadNarrativeState(storage)).toEqual(completedState);
  });

  it('returns false/null during SSR when window is unavailable', () => {
    vi.stubGlobal('window', undefined);
    try {
      expect(saveNarrativeState(sampleState)).toBe(false);
      expect(loadNarrativeState()).toBeNull();
      expect(clearNarrativeState()).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('uses window.localStorage by default when available', () => {
    clearNarrativeState();

    expect(saveNarrativeState(sampleState)).toBe(true);
    expect(loadNarrativeState()).toEqual(sampleState);
    expect(clearNarrativeState()).toBe(true);
    expect(loadNarrativeState()).toBeNull();
  });

  it('returns null when nothing is stored', () => {
    expect(loadNarrativeState(createMemoryStorage())).toBeNull();
  });

  it('returns null for corrupt JSON', () => {
    const storage = createMemoryStorage();
    storage.raw.set(STORAGE_KEY, '{oops');

    expect(loadNarrativeState(storage)).toBeNull();
  });

  it('returns null for an unsupported state version', () => {
    const storage = createMemoryStorage();
    storage.raw.set(
      STORAGE_KEY,
      JSON.stringify({ ...sampleState, version: NARRATIVE_STATE_VERSION + 1 }),
    );

    expect(loadNarrativeState(storage)).toBeNull();
  });

  it('returns null for invalid state shapes', () => {
    const invalidPayloads = ['"text"', '[]', 'null', '{}', '{"version":1}'];

    for (const payload of invalidPayloads) {
      const storage = createMemoryStorage();
      storage.raw.set(STORAGE_KEY, payload);
      expect(loadNarrativeState(storage)).toBeNull();
    }
  });

  it('returns null for structurally corrupt nested state', () => {
    const invalidStates: Array<[string, unknown]> = [
      ['flags array', { ...sampleState, flags: [] }],
      ['flags null', { ...sampleState, flags: null }],
      ['nested flag object', { ...sampleState, flags: { trust_level: { value: 2 } } }],
      ['null flag value', { ...sampleState, flags: { trust_level: null } }],
      ['empty current node', { ...sampleState, currentNodeId: '' }],
      ['numeric current node', { ...sampleState, currentNodeId: 2 }],
      ['numeric chapter', { ...sampleState, chapter: 1 }],
      ['visited not array', { ...sampleState, visitedNodeIds: 'ch1.1' }],
      ['empty visited id', { ...sampleState, visitedNodeIds: ['ch1.1', ''] }],
      ['numeric visited id', { ...sampleState, visitedNodeIds: ['ch1.1', 2] }],
      ['unlocked endings not array', { ...sampleState, unlockedEndings: {} }],
      ['empty unlocked ending', { ...sampleState, unlockedEndings: [''] }],
      ['history not array', { ...sampleState, history: { nodeId: 'ch1.1' } }],
      ['null history entry', { ...sampleState, history: [null] }],
      ['empty history node id', { ...sampleState, history: [{ nodeId: '', at: 1 }] }],
      ['missing history timestamp', { ...sampleState, history: [{ nodeId: 'ch1.1' }] }],
      ['string history timestamp', { ...sampleState, history: [{ nodeId: 'ch1.1', at: '1' }] }],
      [
        'invalid chosen label',
        {
          ...sampleState,
          history: [{ nodeId: 'ch1.1', at: 1, chosenLabel: 5 }],
        },
      ],
      ['non-boolean completed', { ...sampleState, completed: 'yes' }],
      ['empty reached ending', { ...sampleState, reachedEndingId: '' }],
      ['null reached ending', { ...sampleState, reachedEndingId: null }],
      ['numeric reached ending', { ...sampleState, reachedEndingId: 5 }],
    ];

    for (const [, payload] of invalidStates) {
      const storage = createMemoryStorage();
      storage.raw.set(STORAGE_KEY, JSON.stringify(payload));
      expect(loadNarrativeState(storage)).toBeNull();
    }
  });

  it('rejects non-finite numbers in flags and history timestamps', () => {
    const base = JSON.stringify(sampleState);
    const payloads = [
      base.replace('"trust_level":1', '"trust_level":1e999'),
      base.replace('"at":1000', '"at":1e999'),
    ];

    for (const payload of payloads) {
      const storage = createMemoryStorage();
      storage.raw.set(STORAGE_KEY, payload);
      expect(loadNarrativeState(storage)).toBeNull();
    }
  });

  it('clears stored state', () => {
    const storage = createMemoryStorage();
    saveNarrativeState(sampleState, storage);

    expect(clearNarrativeState(storage)).toBe(true);
    expect(loadNarrativeState(storage)).toBeNull();
  });

  it('does not throw when storage access fails', () => {
    const failing: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };

    expect(saveNarrativeState(sampleState, failing)).toBe(false);
    expect(loadNarrativeState(failing)).toBeNull();
    expect(clearNarrativeState(failing)).toBe(false);
  });
});
