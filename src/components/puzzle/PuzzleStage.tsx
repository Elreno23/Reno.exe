'use client';

import { getPuzzleInstance } from '@/data/puzzles';
import type { CircuitPuzzleInstance, PatternPuzzleInstance, RoutePuzzleInstance } from '@/data/puzzles';
import type { Language, LocalizedText } from '@/types/content';
import type { PuzzleNode } from '@/types/narrative';
import type { ActionViewModel } from '@/types/ui';
import {
  PUZZLE_SKIP_ACTION_ID,
  SKIP_PUZZLE_LABEL,
} from '../narrative/narrative-view';
import { CircuitBoard } from './CircuitBoard';
import { PatternGrid } from './PatternGrid';
import { PuzzleHost } from './PuzzleHost';
import { PuzzleSession } from './PuzzleSession';
import {
  buildCircuitCells,
  buildPatternCells,
  buildRouteCells,
} from './puzzle-view-model';
import { RouteGrid } from './RouteGrid';

const UNAVAILABLE_TITLE: LocalizedText = {
  es: 'PUZZLE NO DISPONIBLE',
  en: 'PUZZLE UNAVAILABLE',
};

const UNAVAILABLE_FEEDBACK: LocalizedText = {
  es: 'No se pudo cargar esta interacción. Puedes continuar sin resolverla.',
  en: 'This interaction could not be loaded. You can continue without solving it.',
};

const UNAVAILABLE_SKIP_ACTION: ActionViewModel = {
  id: PUZZLE_SKIP_ACTION_ID,
  label: SKIP_PUZZLE_LABEL,
  variant: 'secondary',
};

type StageHandlers = {
  instructions: LocalizedText;
  hint: LocalizedText;
  language: Language;
  onSolved: () => void;
  onMistake: () => void;
  onSkip: () => void;
};

type PuzzleStageProps = {
  node: PuzzleNode;
  language?: Language;
  onSolved: () => void;
  onMistake: () => void;
  onSkip: () => void;
};

function CircuitPuzzleStage({
  instance,
  ...handlers
}: StageHandlers & { instance: CircuitPuzzleInstance }) {
  return (
    <PuzzleSession
      definition={instance.definition}
      title={instance.title}
      instructions={handlers.instructions}
      hint={handlers.hint}
      language={handlers.language}
      onSolved={handlers.onSolved}
      onMistake={handlers.onMistake}
      onSkip={handlers.onSkip}
      renderBoard={(state, submit) => (
        <CircuitBoard
          nodes={buildCircuitCells(instance.config, state)}
          columns={instance.config.columns}
          language={handlers.language}
          onSelect={(cellId) => submit({ type: 'extend', cellId })}
        />
      )}
    />
  );
}

function RoutePuzzleStage({
  instance,
  ...handlers
}: StageHandlers & { instance: RoutePuzzleInstance }) {
  return (
    <PuzzleSession
      definition={instance.definition}
      title={instance.title}
      instructions={handlers.instructions}
      hint={handlers.hint}
      language={handlers.language}
      onSolved={handlers.onSolved}
      onMistake={handlers.onMistake}
      onSkip={handlers.onSkip}
      renderBoard={(state, submit) => (
        <RouteGrid
          cells={buildRouteCells(instance.config, state)}
          columns={instance.config.columns}
          language={handlers.language}
          onSelect={(cellId) => {
            const cell = instance.config.cells.find((candidate) => candidate.id === cellId);
            if (cell?.kind === 'relay') submit({ type: 'toggle', cellId });
          }}
        />
      )}
    />
  );
}

function PatternPuzzleStage({
  instance,
  ...handlers
}: StageHandlers & { instance: PatternPuzzleInstance }) {
  return (
    <PuzzleSession
      definition={instance.definition}
      title={instance.title}
      instructions={handlers.instructions}
      hint={handlers.hint}
      language={handlers.language}
      onSolved={handlers.onSolved}
      onMistake={handlers.onMistake}
      onSkip={handlers.onSkip}
      renderBoard={(state, submit) => (
        <PatternGrid
          cells={buildPatternCells(instance.config, state)}
          columns={instance.config.columns}
          language={handlers.language}
          onSelect={(cellId) => {
            const cell = instance.config.cells.find((candidate) => candidate.id === cellId);
            if (cell && !cell.locked) submit({ type: 'activate', cellId });
          }}
        />
      )}
    />
  );
}

export function PuzzleStage({
  node,
  language = 'es',
  onSolved,
  onMistake,
  onSkip,
}: PuzzleStageProps) {
  const instance = getPuzzleInstance(node.puzzleId);

  if (!instance) {
    return (
      <PuzzleHost
        title={UNAVAILABLE_TITLE}
        instructions={node.instructions}
        hint={node.hint}
        feedback={UNAVAILABLE_FEEDBACK}
        actions={[UNAVAILABLE_SKIP_ACTION]}
        language={language}
        trapFocus
        onSelect={(actionId) => {
          if (actionId === PUZZLE_SKIP_ACTION_ID) onSkip();
        }}
      >
        {null}
      </PuzzleHost>
    );
  }

  const handlers: StageHandlers = {
    instructions: node.instructions,
    hint: node.hint,
    language,
    onSolved,
    onMistake,
    onSkip,
  };

  switch (instance.kind) {
    case 'circuit':
      return <CircuitPuzzleStage instance={instance} {...handlers} />;
    case 'route':
      return <RoutePuzzleStage instance={instance} {...handlers} />;
    case 'pattern':
      return <PatternPuzzleStage instance={instance} {...handlers} />;
  }
}
