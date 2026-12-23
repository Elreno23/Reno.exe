import { createCircuitDefinition } from '@/engine/puzzles/circuit';
import type { CircuitConfig } from '@/types/puzzle';
import type { CircuitPuzzleInstance } from './types';

const CONFIG: CircuitConfig = {
  columns: 3,
  cells: [
    { id: 'circuit-1-source', kind: 'source', label: { es: 'Entrada', en: 'Input' } },
    { id: 'circuit-1-a', kind: 'relay', label: { es: 'Relé A', en: 'Relay A' } },
    { id: 'circuit-1-b', kind: 'relay', label: { es: 'Relé B', en: 'Relay B' } },
    { id: 'circuit-1-cut', kind: 'blocked', label: { es: 'Cortado', en: 'Cut' } },
    { id: 'circuit-1-c', kind: 'relay', label: { es: 'Relé C', en: 'Relay C' } },
    { id: 'circuit-1-d', kind: 'relay', label: { es: 'Relé D', en: 'Relay D' } },
    { id: 'circuit-1-e', kind: 'relay', label: { es: 'Relé E', en: 'Relay E' } },
    { id: 'circuit-1-f', kind: 'relay', label: { es: 'Relé F', en: 'Relay F' } },
    { id: 'circuit-1-target', kind: 'target', label: { es: 'Salida', en: 'Output' } },
  ],
};

export const CIRCUIT_PUZZLE: CircuitPuzzleInstance = {
  id: 'circuit-1',
  kind: 'circuit',
  title: { es: 'CONECTAR CIRCUITOS', en: 'CONNECT CIRCUITS' },
  config: CONFIG,
  definition: createCircuitDefinition(CONFIG),
};
