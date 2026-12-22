'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { NarrativeAction } from '@/engine/actions';
import type { NarrativeGraph } from '@/engine/graph';
import { saveNarrativeState } from '@/engine/persistence';
import { createInitialState, createNarrativeReducer } from '@/engine/reducer';
import { getCurrentNode, getSelectableOptions, type SelectableOption } from '@/engine/selectors';
import type { NarrativeNode, NarrativeState } from '@/types/narrative';

type NarrativeContextValue = {
  state: NarrativeState;
  currentNode: NarrativeNode;
  selectableOptions: SelectableOption[];
  dispatch: Dispatch<NarrativeAction>;
};

const NarrativeContext = createContext<NarrativeContextValue | null>(null);

type NarrativeProviderProps = {
  graph: NarrativeGraph;
  entryNodeId: string;
  children: ReactNode;
};

export function NarrativeProvider({
  graph,
  entryNodeId,
  children,
}: NarrativeProviderProps) {
  const reducer = useMemo(() => createNarrativeReducer(graph), [graph]);
  const [state, dispatch] = useReducer(reducer, graph, (initialGraph) =>
    createInitialState(initialGraph, entryNodeId),
  );

  const initialStateRef = useRef(state);

  useEffect(() => {
    if (state === initialStateRef.current) return;
    saveNarrativeState(state);
  }, [state]);

  const value = useMemo<NarrativeContextValue>(
    () => ({
      state,
      currentNode: getCurrentNode(state, graph),
      selectableOptions: getSelectableOptions(state, graph),
      dispatch,
    }),
    [state, graph],
  );

  return <NarrativeContext.Provider value={value}>{children}</NarrativeContext.Provider>;
}

export function useNarrative(): NarrativeContextValue {
  const context = useContext(NarrativeContext);
  if (!context) {
    throw new Error('useNarrative must be used within a NarrativeProvider');
  }
  return context;
}
