'use client';

import { useCallback, useState } from 'react';
import type { LocalizedText } from '@/types/content';
import type { PuzzleDefinition } from '@/types/puzzle';

export const PUZZLE_HINT_MISTAKE_THRESHOLD = 3;

function createMistakeFeedback(mistakes: number): LocalizedText {
  if (mistakes >= PUZZLE_HINT_MISTAKE_THRESHOLD) {
    return {
      es: `Fallo de conexión (${mistakes}). Pista sugerida disponible bajo demanda.`,
      en: `Connection fault (${mistakes}). Suggested hint available on demand.`,
    };
  }

  return {
    es: `Fallo de conexión (${mistakes}). Revisa el tablero y reintenta.`,
    en: `Connection fault (${mistakes}). Check the board and try again.`,
  };
}

export type PuzzleSession<TState, TMove> = {
  state: TState;
  mistakes: number;
  hintSuggested: boolean;
  feedback: LocalizedText | null;
  submit: (move: TMove) => void;
  reset: () => void;
};

export function usePuzzleSession<TState, TMove>(
  definition: PuzzleDefinition<TState, TMove>,
  onSolved: () => void,
  onMistake: () => void,
): PuzzleSession<TState, TMove> {
  const [state, setState] = useState<TState>(() => definition.initial);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<LocalizedText | null>(null);

  const submit = useCallback(
    (move: TMove) => {
      const next = definition.applyMove(state, move);
      if (next === state) return;

      setState(next);

      if (definition.isSolved(next)) {
        setFeedback(null);
        onSolved();
        return;
      }

      if (definition.isFail(next)) {
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        setFeedback(createMistakeFeedback(nextMistakes));
        onMistake();
        return;
      }

      setFeedback(null);
    },
    [definition, mistakes, onMistake, onSolved, state],
  );

  const reset = useCallback(() => {
    setState(definition.initial);
    setFeedback(null);
  }, [definition]);

  return {
    state,
    mistakes,
    hintSuggested: mistakes >= PUZZLE_HINT_MISTAKE_THRESHOLD,
    feedback,
    submit,
    reset,
  };
}
