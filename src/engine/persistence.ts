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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonEmptyStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isNonEmptyString);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isFlagValue(value: unknown): boolean {
  return typeof value === 'boolean' || typeof value === 'string' || isFiniteNumber(value);
}

function isHistoryEntry(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isNonEmptyString(value.nodeId) &&
    (value.chosenLabel === undefined || typeof value.chosenLabel === 'string') &&
    isFiniteNumber(value.at)
  );
}

function isValidNarrativeState(value: unknown): value is NarrativeState {
  if (!isRecord(value)) return false;

  return (
    value.version === NARRATIVE_STATE_VERSION &&
    isNonEmptyString(value.currentNodeId) &&
    typeof value.chapter === 'string' &&
    isRecord(value.flags) &&
    Object.values(value.flags).every(isFlagValue) &&
    isNonEmptyStringArray(value.visitedNodeIds) &&
    Array.isArray(value.history) &&
    value.history.every(isHistoryEntry) &&
    isNonEmptyStringArray(value.unlockedEndings) &&
    typeof value.completed === 'boolean' &&
    (value.reachedEndingId === undefined || isNonEmptyString(value.reachedEndingId))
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
