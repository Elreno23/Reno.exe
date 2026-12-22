import { NARRATIVE_STATE_VERSION, type NarrativeState } from '@/types/narrative';

const STORAGE_KEY = 'reno-exe:narrative';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function getStorage(): StorageLike | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function isValidNarrativeState(value: unknown): value is NarrativeState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;

  return (
    typeof state.version === 'number' &&
    typeof state.currentNodeId === 'string' &&
    typeof state.chapter === 'string' &&
    typeof state.flags === 'object' &&
    state.flags !== null &&
    !Array.isArray(state.flags) &&
    Array.isArray(state.visitedNodeIds) &&
    Array.isArray(state.history) &&
    Array.isArray(state.unlockedEndings) &&
    typeof state.completed === 'boolean' &&
    (state.reachedEndingId === undefined || typeof state.reachedEndingId === 'string')
  );
}

export function saveNarrativeState(
  state: NarrativeState,
  storage: StorageLike | undefined = getStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadNarrativeState(
  storage: StorageLike | undefined = getStorage(),
): NarrativeState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidNarrativeState(parsed)) return null;
    if (parsed.version !== NARRATIVE_STATE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearNarrativeState(
  storage: StorageLike | undefined = getStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
