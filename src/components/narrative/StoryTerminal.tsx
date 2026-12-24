'use client';

import type { Language } from '@/types/content';
import { useNarrative } from '@/state/NarrativeContext';
import { CinematicPlayer } from '../cinematic/CinematicPlayer';
import { PuzzleStage } from '../puzzle/PuzzleStage';
import { Terminal } from '../terminal/Terminal';
import {
  buildCinematicFallbackLines,
  buildTerminalView,
  resolveNarrativeAction,
} from './narrative-view';

type StoryTerminalProps = {
  language?: Language;
};

export function StoryTerminal({ language = 'es' }: StoryTerminalProps) {
  const { currentNode, selectableOptions, dispatch } = useNarrative();
  const view = buildTerminalView(currentNode, selectableOptions);
  const cinematicFallbackLines =
    currentNode.kind === 'cinematic'
      ? buildCinematicFallbackLines(currentNode)
      : [];

  const handleSelect = (actionId: string) => {
    const action = resolveNarrativeAction(actionId);
    if (action) dispatch(action);
  };

  return (
    <Terminal
      lines={view.lines}
      actions={view.actions}
      language={language}
      onSelect={handleSelect}
    >
      {currentNode.kind === 'puzzle' ? (
        <PuzzleStage
          key={currentNode.id}
          node={currentNode}
          language={language}
          onSolved={() => dispatch({ type: 'PUZZLE_SUCCEEDED' })}
          onMistake={() => dispatch({ type: 'PUZZLE_MISTAKE' })}
          onSkip={() => dispatch({ type: 'PUZZLE_SKIPPED' })}
        />
      ) : currentNode.kind === 'cinematic' ? (
        <CinematicPlayer
          key={currentNode.id}
          media={currentNode.media}
          fallbackLines={cinematicFallbackLines}
          caption={currentNode.caption}
          autoPlay
          language={language}
          onSkip={() => dispatch({ type: 'ADVANCE' })}
        />
      ) : null}
    </Terminal>
  );
}
