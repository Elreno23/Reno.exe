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

const STORAGE_KEY = 'reno-exe:narrative';

describe('narrative persistence', () => {
  it('round-trips a valid state', () => {
    const storage = createMemoryStorage();

    expect(saveNarrativeState(sampleState, storage)).toBe(true);
    expect(loadNarrativeState(storage)).toEqual(sampleState);
    expect(storage.raw.has(STORAGE_KEY)).toBe(true);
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
