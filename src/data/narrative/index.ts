import { buildGraph } from '@/engine/graph';
import { ch1 } from './chapters/ch1';

export const NARRATIVE_GRAPH = buildGraph(ch1);

export const NARRATIVE_ENTRY_NODE_ID = 'ch1.1';
