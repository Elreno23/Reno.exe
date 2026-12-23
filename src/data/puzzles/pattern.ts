import { createPatternDefinition } from '@/engine/puzzles/pattern';
import type { PatternConfig } from '@/types/puzzle';
import type { PatternPuzzleInstance } from './types';

const CONFIG: PatternConfig = {
  columns: 3,
  cells: [
    { id: 'pattern-1-a', label: { es: 'A', en: 'A' } },
    { id: 'pattern-1-b', label: { es: 'B', en: 'B' } },
    { id: 'pattern-1-c', label: { es: 'C', en: 'C' }, locked: true },
    { id: 'pattern-1-d', label: { es: 'D', en: 'D' } },
    { id: 'pattern-1-e', label: { es: 'E', en: 'E' } },
    { id: 'pattern-1-f', label: { es: 'F', en: 'F' } },
    { id: 'pattern-1-g', label: { es: 'G', en: 'G' }, locked: true },
    { id: 'pattern-1-h', label: { es: 'H', en: 'H' } },
    { id: 'pattern-1-i', label: { es: 'I', en: 'I' } },
  ],
  pattern: [
    'pattern-1-a',
    'pattern-1-b',
    'pattern-1-e',
    'pattern-1-h',
    'pattern-1-i',
  ],
};

export const PATTERN_PUZZLE: PatternPuzzleInstance = {
  id: 'pattern-1',
  kind: 'pattern',
  title: { es: 'RECONSTRUIR EL PATRÓN', en: 'REBUILD THE PATTERN' },
  config: CONFIG,
  definition: createPatternDefinition(CONFIG),
};
