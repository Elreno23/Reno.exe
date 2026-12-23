import { createRouteDefinition } from '@/engine/puzzles/route';
import type { RouteConfig } from '@/types/puzzle';
import type { RoutePuzzleInstance } from './types';

const CONFIG: RouteConfig = {
  columns: 3,
  cells: [
    { id: 'route-1-a', kind: 'relay', label: { es: 'Relé A', en: 'Relay A' } },
    { id: 'route-1-b', kind: 'relay', label: { es: 'Relé B', en: 'Relay B' } },
    { id: 'route-1-exit', kind: 'exit', label: { es: 'Salida', en: 'Exit' } },
    { id: 'route-1-source', kind: 'source', label: { es: 'Fuente', en: 'Source' } },
    { id: 'route-1-c', kind: 'relay', label: { es: 'Relé C', en: 'Relay C' } },
    { id: 'route-1-d', kind: 'relay', label: { es: 'Relé D', en: 'Relay D' } },
    { id: 'route-1-cut-a', kind: 'blocked', label: { es: 'Cortado', en: 'Cut' } },
    { id: 'route-1-e', kind: 'relay', label: { es: 'Relé E', en: 'Relay E' } },
    { id: 'route-1-trap', kind: 'trap', label: { es: 'Trampa', en: 'Trap' } },
    { id: 'route-1-f', kind: 'relay', label: { es: 'Relé F', en: 'Relay F' } },
    { id: 'route-1-g', kind: 'relay', label: { es: 'Relé G', en: 'Relay G' } },
    { id: 'route-1-cut-b', kind: 'blocked', label: { es: 'Cortado', en: 'Cut' } },
  ],
};

export const ROUTE_PUZZLE: RoutePuzzleInstance = {
  id: 'route-1',
  kind: 'route',
  title: { es: 'REDIRIGIR LA RED', en: 'REROUTE THE NETWORK' },
  config: CONFIG,
  definition: createRouteDefinition(CONFIG),
};
