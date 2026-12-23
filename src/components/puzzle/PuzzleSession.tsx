'use client';

import type { ReactNode } from 'react';
import type { Language, LocalizedText } from '@/types/content';
import type { PuzzleDefinition } from '@/types/puzzle';
import type { ActionViewModel } from '@/types/ui';
import {
  PUZZLE_SKIP_ACTION_ID,
  SKIP_PUZZLE_LABEL,
} from '../narrative/narrative-view';
import { PuzzleHost } from './PuzzleHost';
import { usePuzzleSession } from './usePuzzleSession';

export const PUZZLE_RETRY_ACTION_ID = 'puzzle:retry';

const RETRY_LABEL: LocalizedText = {
  es: 'Reintentar',
  en: 'Retry',
};

const RETRY_ACTION: ActionViewModel = {
  id: PUZZLE_RETRY_ACTION_ID,
  label: RETRY_LABEL,
  variant: 'secondary',
};

const SKIP_ACTION: ActionViewModel = {
  id: PUZZLE_SKIP_ACTION_ID,
  label: SKIP_PUZZLE_LABEL,
  variant: 'secondary',
};

type PuzzleSessionProps<TState, TMove> = {
  definition: PuzzleDefinition<TState, TMove>;
  title: LocalizedText;
  instructions: LocalizedText;
  hint: LocalizedText;
  language?: Language;
  renderBoard: (state: TState, submit: (move: TMove) => void) => ReactNode;
  onSolved: () => void;
  onMistake: () => void;
  onSkip: () => void;
};

export function PuzzleSession<TState, TMove>({
  definition,
  title,
  instructions,
  hint,
  language = 'es',
  renderBoard,
  onSolved,
  onMistake,
  onSkip,
}: PuzzleSessionProps<TState, TMove>) {
  const session = usePuzzleSession(definition, onSolved, onMistake);
  const actions = [RETRY_ACTION, SKIP_ACTION];

  const handleAction = (actionId: string) => {
    if (actionId === PUZZLE_RETRY_ACTION_ID) {
      session.reset();
      return;
    }
    if (actionId === PUZZLE_SKIP_ACTION_ID) {
      onSkip();
    }
  };

  return (
    <PuzzleHost
      title={title}
      instructions={instructions}
      hint={hint}
      hintSuggested={session.hintSuggested}
      feedback={session.feedback ?? undefined}
      actions={actions}
      language={language}
      trapFocus
      onSelect={handleAction}
    >
      {renderBoard(session.state, session.submit)}
    </PuzzleHost>
  );
}
