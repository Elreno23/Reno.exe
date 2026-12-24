import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LocalizedText, MediaAsset } from '@/types/content';
import type { TerminalLineViewModel } from '@/types/ui';
import { CinematicPlayer } from './CinematicPlayer';

const t = (es: string, en: string): LocalizedText => ({ es, en });

const VIDEO_MEDIA: MediaAsset = {
  kind: 'video',
  src: '/cinematics/v1.mp4',
  poster: '/cinematics/v1.svg',
  alt: t('Ruinas nocturnas', 'Night ruins'),
};

const IMAGE_MEDIA: MediaAsset = {
  kind: 'image',
  src: '/cinematics/v1.webp',
  poster: '/cinematics/v1.svg',
  alt: t('Archivo recuperado', 'Recovered file'),
};

const CAPTION = t('Señal detectada', 'Signal detected');

const FALLBACK_LINES: TerminalLineViewModel[] = [
  {
    id: 'cin1:line:0',
    speaker: 'system',
    text: t('Sin señal de vídeo.', 'No video signal.'),
  },
  {
    id: 'cin1:line:1',
    speaker: 'system',
    text: t('La transmisión se perdió.', 'The transmission was lost.'),
  },
];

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
  vi.useRealTimers();
});

describe('CinematicPlayer', () => {
  it('renders a muted autoplaying video with its poster and caption', () => {
    const { container } = render(
      <CinematicPlayer
        media={VIDEO_MEDIA}
        fallbackLines={FALLBACK_LINES}
        caption={CAPTION}
        autoPlay
        language="es"
      />,
    );

    const video = container.querySelector('video');
    expect(video).toBeInstanceOf(HTMLVideoElement);
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).toHaveAttribute('poster', VIDEO_MEDIA.poster);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('aria-label', VIDEO_MEDIA.alt.es);
    expect(video?.muted).toBe(true);
    expect(video?.autoplay).toBe(true);
    expect(screen.getByRole('group', { name: 'Cinemática' })).toBeInTheDocument();
    expect(screen.getAllByText(CAPTION.es)).toHaveLength(1);
    expect(screen.queryByText(FALLBACK_LINES[0].text.es)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Salida de terminal' })).not.toBeInTheDocument();
  });

  it('renders image cinematics with their accessible description', () => {
    const { container } = render(
      <CinematicPlayer
        media={IMAGE_MEDIA}
        fallbackLines={FALLBACK_LINES}
        caption={CAPTION}
        autoPlay
        language="es"
      />,
    );

    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('img', { name: IMAGE_MEDIA.alt.es })).toHaveAttribute(
      'src',
      expect.stringContaining(IMAGE_MEDIA.src),
    );
    expect(screen.getAllByText(CAPTION.es)).toHaveLength(1);
    expect(screen.queryByText(FALLBACK_LINES[0].text.es)).not.toBeInTheDocument();
  });

  it('shows the poster and fallback lines when video playback fails', () => {
    const { container } = render(
      <CinematicPlayer
        media={VIDEO_MEDIA}
        fallbackLines={FALLBACK_LINES}
        caption={CAPTION}
        autoPlay
        language="es"
      />,
    );

    const video = container.querySelector('video');
    if (!video) throw new Error('Expected video element');

    fireEvent.error(video);

    expect(container.querySelector('video')).toBeNull();
    const poster = screen.getByRole('img', { name: VIDEO_MEDIA.alt.es });
    expect(poster).toHaveAttribute('src', expect.stringContaining(VIDEO_MEDIA.poster));

    const log = screen.getByRole('region', { name: 'Salida de terminal' });
    expect(log).toHaveTextContent(FALLBACK_LINES[0].text.es);
    expect(log).toHaveTextContent(FALLBACK_LINES[1].text.es);
    expect(screen.getAllByText(CAPTION.es)).toHaveLength(1);

    fireEvent.error(poster);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(log).toHaveTextContent(FALLBACK_LINES[0].text.es);
  });

  it('falls back when an image asset fails to load', () => {
    render(
      <CinematicPlayer
        media={IMAGE_MEDIA}
        fallbackLines={FALLBACK_LINES}
        language="es"
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: IMAGE_MEDIA.alt.es }));

    const poster = screen.getByRole('img', { name: IMAGE_MEDIA.alt.es });
    expect(poster).toHaveAttribute('src', expect.stringContaining(IMAGE_MEDIA.poster));
    expect(screen.getByRole('region', { name: 'Salida de terminal' })).toHaveTextContent(
      FALLBACK_LINES[0].text.es,
    );
  });

  it('shows the poster and fallback lines without a video under reduced motion', () => {
    window.matchMedia = createMatchMedia(true);

    const { container } = render(
      <CinematicPlayer
        media={VIDEO_MEDIA}
        fallbackLines={FALLBACK_LINES}
        caption={CAPTION}
        autoPlay
        language="es"
      />,
    );

    expect(container.querySelector('video')).toBeNull();
    const poster = screen.getByRole('img', { name: VIDEO_MEDIA.alt.es });
    expect(poster).toHaveAttribute('src', expect.stringContaining(VIDEO_MEDIA.poster));
    expect(screen.getByText(FALLBACK_LINES[0].text.es)).toBeInTheDocument();
    expect(screen.getByText(FALLBACK_LINES[1].text.es)).toBeInTheDocument();
    expect(screen.getAllByText(CAPTION.es)).toHaveLength(1);
  });

  it('localizes the skip control and resets its delay when the media source changes', () => {
    vi.useFakeTimers();
    const onSkip = vi.fn();

    const { rerender } = render(
      <CinematicPlayer
        media={VIDEO_MEDIA}
        fallbackLines={FALLBACK_LINES}
        onSkip={onSkip}
        language="es"
      />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1499);
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    fireEvent.click(screen.getByRole('button', { name: '[SALTAR ▸]' }));
    expect(onSkip).toHaveBeenCalledTimes(1);

    rerender(
      <CinematicPlayer
        media={{ ...VIDEO_MEDIA, src: '/cinematics/v2.mp4' }}
        fallbackLines={FALLBACK_LINES}
        onSkip={onSkip}
        language="en"
      />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1499);
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('button', { name: '[SKIP ▸]' })).toBeInTheDocument();
  });
});
