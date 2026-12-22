import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildGraph } from '@/engine/graph';
import { NarrativeProvider } from '@/state/NarrativeContext';
import type { LocalizedText } from '@/types/content';
import {
  NARRATIVE_STATE_VERSION,
  type NarrativeNode,
  type NarrativeOption,
} from '@/types/narrative';
import { StoryTerminal } from './StoryTerminal';

const STORAGE_KEY = 'reno-exe:narrative';

const t = (es: string): LocalizedText => ({ es, en: es });

const honest: NarrativeOption = {
  label: t('Honesto'),
  next: 'ch1.4',
  sets: { identity_honest: true },
};
const secret: NarrativeOption = {
  label: t('Secreto'),
  next: 'ch1.5',
  conditions: [{ flag: 'identity_honest', equals: true }],
};
const silence: NarrativeOption = {
  label: t('Silencio'),
  next: 'ch1.6',
  sets: { trust_level: 0 },
};

const nodes: NarrativeNode[] = [
  {
    kind: 'dialogue',
    id: 'ch1.1',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Primera línea')],
    next: 'ch1.2',
  },
  {
    kind: 'dialogue',
    id: 'ch1.2',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Segunda línea')],
    next: 'ch1.3',
  },
  {
    kind: 'choice',
    id: 'ch1.3',
    chapter: 'ch1',
    prompt: t('¿Quién eres?'),
    options: [honest, secret, silence],
  },
  {
    kind: 'dialogue',
    id: 'ch1.4',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Respuesta honesta')],
    next: 'ch1.3',
  },
  {
    kind: 'dialogue',
    id: 'ch1.5',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Respuesta secreta')],
    next: 'ch1.7',
  },
  {
    kind: 'dialogue',
    id: 'ch1.6',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Respuesta silenciosa')],
    next: 'ch1.7',
  },
  {
    kind: 'dialogue',
    id: 'ch1.7',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Cierre')],
    next: 'end1',
  },
  {
    kind: 'ending',
    id: 'end1',
    title: t('Final'),
    epilogue: [t('Epílogo')],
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

function readSavedState() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as {
    version: number;
    currentNodeId: string;
    flags: Record<string, unknown>;
    completed: boolean;
    reachedEndingId?: string;
  };
}

describe('StoryTerminal', () => {
  it('renders dialogue lines and advances on Continue', async () => {
    const user = userEvent.setup();
    renderStory();

    expect(screen.getByText('Primera línea')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(screen.getByText('Segunda línea')).toBeInTheDocument();
  });

  it('renders choices with conditional options hidden until their flags are met', async () => {
    const user = userEvent.setup();
    renderStory();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    await user.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(screen.getByText('¿Quién eres?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Honesto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Silencio' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Secreto' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Honesto' }));
    expect(screen.getByText('Respuesta honesta')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    expect(screen.getByText('¿Quién eres?')).toBeInTheDocument();

    const secretButton = screen.getByRole('button', { name: 'Secreto' });
    await user.click(secretButton);
    expect(screen.getByText('Respuesta secreta')).toBeInTheDocument();
  });

  it('persists consequences after an interaction', async () => {
    const user = userEvent.setup();
    renderStory();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    await user.click(screen.getByRole('button', { name: 'Honesto' }));

    const saved = readSavedState();

    expect(saved.version).toBe(NARRATIVE_STATE_VERSION);
    expect(saved.currentNodeId).toBe('ch1.4');
    expect(saved.flags.identity_honest).toBe(true);
    expect(saved.completed).toBe(false);
  });

  it('renders endings without further actions and records completion', async () => {
    const user = userEvent.setup();
    renderStory();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    await user.click(screen.getByRole('button', { name: 'Silencio' }));
    expect(screen.getByText('Respuesta silenciosa')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));
    expect(screen.getByText('Cierre')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(screen.getByText('Final')).toBeInTheDocument();
    expect(screen.getByText('Epílogo')).toBeInTheDocument();
    expect(screen.queryAllByRole('button')).toHaveLength(0);

    const saved = readSavedState();
    expect(saved.completed).toBe(true);
    expect(saved.reachedEndingId).toBe('end1');
    expect(saved.flags.trust_level).toBe(0);
  });

  it('does not overwrite stored progress before the visitor acts', async () => {
    window.localStorage.setItem(STORAGE_KEY, 'pre-existing');
    const user = userEvent.setup();
    renderStory();

    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('pre-existing');

    await user.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBe('pre-existing');
  });
});
