import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildGraph } from '@/engine/graph';
import { NarrativeProvider } from '@/state/NarrativeContext';
import type { LocalizedText, MediaAsset } from '@/types/content';
import {
  NARRATIVE_STATE_VERSION,
  type NarrativeNode,
} from '@/types/narrative';
import { StoryTerminal } from './StoryTerminal';

const STORAGE_KEY = 'reno-exe:narrative';

const t = (es: string, en: string): LocalizedText => ({ es, en });

const VIDEO_MEDIA: MediaAsset = {
  kind: 'video',
  src: '/cinematics/ch1-1.mp4',
  poster: '/cinematics/ch1-1.svg',
  alt: t('Ruinas de la ciudad', 'City ruins'),
};

const IMAGE_MEDIA: MediaAsset = {
  kind: 'image',
  src: '/cinematics/ch1-2.webp',
  poster: '/cinematics/ch1-2.svg',
  alt: t('Mapa de la resistencia', 'Resistance map'),
};

const singleNodes: NarrativeNode[] = [
  {
    kind: 'cinematic',
    id: 'ch1.1',
    chapter: 'ch1',
    media: VIDEO_MEDIA,
    caption: t('Transmisión de apertura', 'Opening transmission'),
    fallbackLines: [t('Sin vídeo de apertura.', 'No opening video.')],
    onEnter: { data_recovered: true },
    next: 'ch1.2',
  },
  {
    kind: 'dialogue',
    id: 'ch1.2',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Después de la cinemática', 'After the cinematic')],
    next: 'end1',
  },
  {
    kind: 'ending',
    id: 'end1',
    title: t('Final', 'Ending'),
    epilogue: [t('Fin', 'The end')],
  },
];

const chainNodes: NarrativeNode[] = [
  {
    kind: 'cinematic',
    id: 'ch1.1',
    chapter: 'ch1',
    media: VIDEO_MEDIA,
    caption: t('Primera transmisión', 'First transmission'),
    fallbackLines: [t('Sin primera señal.', 'No first signal.')],
    next: 'ch1.2',
  },
  {
    kind: 'cinematic',
    id: 'ch1.2',
    chapter: 'ch1',
    media: IMAGE_MEDIA,
    caption: t('Segunda transmisión', 'Second transmission'),
    fallbackLines: [t('Sin segunda señal.', 'No second signal.')],
    next: 'ch1.3',
  },
  {
    kind: 'dialogue',
    id: 'ch1.3',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [t('Después de la cadena', 'After the chain')],
    next: 'end1',
  },
  {
    kind: 'ending',
    id: 'end1',
    title: t('Final', 'Ending'),
    epilogue: [t('Fin', 'The end')],
  },
];

const singleGraph = buildGraph(singleNodes);
const chainGraph = buildGraph(chainNodes);
const originalMatchMedia = window.matchMedia;

function createMatchMedia(reducedMotion: boolean): typeof window.matchMedia {
  return ((query: string) => ({
    matches: reducedMotion && query.includes('reduce'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  window.matchMedia = createMatchMedia(false);
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  window.localStorage.clear();
  vi.useRealTimers();
});

function renderStory(
  graph = singleGraph,
  entryNodeId = 'ch1.1',
  language: 'es' | 'en' = 'es',
) {
  return render(
    <NarrativeProvider graph={graph} entryNodeId={entryNodeId}>
      <StoryTerminal language={language} />
    </NarrativeProvider>,
  );
}

function readSavedState() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as {
    version: number;
    currentNodeId: string;
    flags: Record<string, unknown>;
    completed: boolean;
  } | null;
}

describe('StoryTerminal cinematic nodes', () => {
  it('renders the cinematic inside the terminal without duplicating its caption or fallback', () => {
    const { container } = renderStory();

    const video = container.querySelector('video');
    expect(video).toBeInstanceOf(HTMLVideoElement);
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).toHaveAttribute('poster', VIDEO_MEDIA.poster);
    expect(video?.muted).toBe(true);
    expect(video?.autoplay).toBe(true);

    expect(screen.getAllByText('Transmisión de apertura')).toHaveLength(1);
    expect(screen.queryByText('Sin vídeo de apertura.')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Salida de terminal' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not advance or persist progress when the video ends', () => {
    const { container } = renderStory();
    const video = container.querySelector('video');
    if (!video) throw new Error('Expected cinematic video');

    fireEvent.ended(video);

    expect(screen.getByText('Transmisión de apertura')).toBeInTheDocument();
    expect(screen.queryByText('Después de la cinemática')).not.toBeInTheDocument();
    expect(readSavedState()).toBeNull();
  });

  it('offers a single localized keyboard skip after 1.5 seconds and continues the narrative', async () => {
    vi.useFakeTimers();
    renderStory();

    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1499);
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getAllByRole('button')).toHaveLength(1);

    vi.useRealTimers();
    const user = userEvent.setup();
    const skip = screen.getByRole('button', { name: '[SALTAR ▸]' });
    await user.tab();
    expect(skip).toHaveFocus();

    await user.keyboard('{Enter}');

    const saved = readSavedState();
    expect(saved?.version).toBe(NARRATIVE_STATE_VERSION);
    expect(saved?.currentNodeId).toBe('ch1.2');
    expect(saved?.flags.data_recovered).toBe(true);
    expect(screen.queryByRole('button', { name: '[SALTAR ▸]' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Salida de terminal' })).toHaveTextContent(
      'Después de la cinemática',
    );
    expect(screen.queryByRole('group', { name: 'Cinemática' })).not.toBeInTheDocument();
  });

  it('shows the poster and fallback lines when the video asset fails', () => {
    const { container } = renderStory();
    const video = container.querySelector('video');
    if (!video) throw new Error('Expected cinematic video');

    fireEvent.error(video);

    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('img', { name: VIDEO_MEDIA.alt.es })).toHaveAttribute(
      'src',
      expect.stringContaining(VIDEO_MEDIA.poster),
    );
    expect(screen.getByRole('region', { name: 'Salida de terminal' })).toHaveTextContent(
      'Sin vídeo de apertura.',
    );
    expect(screen.getAllByText('Transmisión de apertura')).toHaveLength(1);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows only the poster and fallback lines under reduced motion', () => {
    window.matchMedia = createMatchMedia(true);
    const { container } = renderStory();

    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('img', { name: VIDEO_MEDIA.alt.es })).toHaveAttribute(
      'src',
      expect.stringContaining(VIDEO_MEDIA.poster),
    );
    expect(screen.getByText('Sin vídeo de apertura.')).toBeInTheDocument();
    expect(screen.getAllByText('Transmisión de apertura')).toHaveLength(1);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('resets the skip delay when advancing to another cinematic node', () => {
    vi.useFakeTimers();
    const { container } = renderStory(chainGraph);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    fireEvent.click(screen.getByRole('button', { name: '[SALTAR ▸]' }));

    expect(screen.getByText('Segunda transmisión')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: IMAGE_MEDIA.alt.es })).toHaveAttribute(
      'src',
      expect.stringContaining(IMAGE_MEDIA.src),
    );
    expect(container.querySelector('video')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1499);
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('button', { name: '[SALTAR ▸]' })).toBeInTheDocument();
  });
});
