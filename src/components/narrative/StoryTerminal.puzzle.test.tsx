import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildGraph } from '@/engine/graph';
import { NarrativeProvider } from '@/state/NarrativeContext';
import type { LocalizedText } from '@/types/content';
import { NARRATIVE_STATE_VERSION, type NarrativeNode } from '@/types/narrative';
import { StoryTerminal } from './StoryTerminal';

const STORAGE_KEY = 'reno-exe:narrative';

const t = (es: string): LocalizedText => ({ es, en: es });

const nodes: NarrativeNode[] = [
  {
    kind: 'puzzle',
    id: 'ch1.1',
    chapter: 'ch1',
    puzzleId: 'circuit-1',
    prompt: t('Repara el relay'),
    instructions: t('Conecta los circuitos'),
    hint: t('Baja por la columna derecha'),
    onSuccess: { sets: { data_recovered: true }, next: 'ch1.2' },
    onMistake: { sets: { alert_raised: true } },
    onSkip: { sets: { time_lost: true }, next: 'ch1.2' },
  },
  {
    kind: 'dialogue',
    id: 'ch1.2',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Después del puzzle')],
    next: 'end1',
  },
  {
    kind: 'ending',
    id: 'end1',
    title: t('Final'),
    epilogue: [t('Fin')],
  },
];

const graph = buildGraph(nodes);
const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  window.localStorage.clear();
});

function renderStory() {
  return render(
    <NarrativeProvider graph={graph} entryNodeId="ch1.1">
      <StoryTerminal language="es" />
    </NarrativeProvider>,
  );
}

type SavedState = {
  version: number;
  currentNodeId: string;
  flags: Record<string, unknown>;
  completed: boolean;
};

function readSavedState(): SavedState | null {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as SavedState | null;
}

describe('StoryTerminal puzzle nodes', () => {
  it('renders the puzzle inside the terminal and solves it with cell activation', async () => {
    const user = userEvent.setup();
    renderStory();

    expect(screen.getByText('Repara el relay')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'CONECTAR CIRCUITOS' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Entrada/ })).toHaveFocus();

    for (const label of [/Relé A/, /Relé B/, /Relé D/, /Salida/]) {
      await user.click(screen.getByRole('button', { name: label }));
    }

    expect(screen.getByText('Después del puzzle')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Entrada/ })).not.toBeInTheDocument();

    const saved = readSavedState();
    expect(saved?.version).toBe(NARRATIVE_STATE_VERSION);
    expect(saved?.currentNodeId).toBe('ch1.2');
    expect(saved?.flags.data_recovered).toBe(true);
  });

  it('applies mistakes immediately and suggests the hint after three errors without opening it', async () => {
    const user = userEvent.setup();
    const result = renderStory();

    await user.click(screen.getByRole('button', { name: /Cortado/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Fallo de conexión (1)');
    expect(readSavedState()?.flags.alert_raised).toBe(true);

    await user.click(screen.getByRole('button', { name: /Cortado/ }));
    await user.click(screen.getByRole('button', { name: /Cortado/ }));

    expect(screen.getByRole('status')).toHaveTextContent('Fallo de conexión (3)');
    expect(screen.getByText('· SUGERIDA')).toBeInTheDocument();
    expect(readSavedState()?.currentNodeId).toBe('ch1.1');

    const details = result.container.querySelector('details');
    expect(details).toHaveAttribute('data-suggested', 'true');
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText('Baja por la columna derecha')).toBeInTheDocument();
  });

  it('resets the board with Retry while keeping the visitor on the puzzle node', async () => {
    const user = userEvent.setup();
    renderStory();

    await user.click(screen.getByRole('button', { name: /Relé A/ }));
    expect(screen.getByRole('button', { name: /Relé A/ })).toHaveAttribute(
      'data-state',
      'active',
    );

    await user.click(screen.getByRole('button', { name: /Reintentar/ }));

    expect(screen.getByRole('button', { name: /Relé A/ })).toHaveAttribute(
      'data-state',
      'idle',
    );
    expect(screen.getByRole('button', { name: /Entrada/ })).toHaveAttribute(
      'data-state',
      'active',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('skips the puzzle with onSkip consequences and returns focus to the terminal', async () => {
    const user = userEvent.setup();
    renderStory();

    await user.click(screen.getByRole('button', { name: /Saltar puzzle/ }));

    expect(screen.getByText('Después del puzzle')).toBeInTheDocument();
    const saved = readSavedState();
    expect(saved?.currentNodeId).toBe('ch1.2');
    expect(saved?.flags.time_lost).toBe(true);
    expect(saved?.flags.data_recovered).toBeUndefined();
    expect(document.querySelector('[data-story-terminal]')).toHaveFocus();
  });
});
