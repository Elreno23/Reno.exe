'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { Language, LocalizedText, MediaAsset } from '@/types/content';
import type { TerminalLineViewModel } from '@/types/ui';
import { OutputLog } from '../terminal/OutputLog';
import styles from './CinematicPlayer.module.css';

const SKIP_DELAY_MS = 1500;

const PLAYER_LABEL: LocalizedText = {
  es: 'Cinemática',
  en: 'Cinematic',
};

const SKIP_LABEL: LocalizedText = {
  es: '[SALTAR ▸]',
  en: '[SKIP ▸]',
};

type CinematicPlayerProps = {
  media: MediaAsset;
  fallbackLines: TerminalLineViewModel[];
  caption?: LocalizedText;
  autoPlay?: boolean;
  onSkip?: () => void;
  language?: Language;
};

export function CinematicPlayer({
  media,
  fallbackLines,
  caption,
  autoPlay = false,
  onSkip,
  language = 'es',
}: CinematicPlayerProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [skipReady, setSkipReady] = useState(false);
  const [prevSrc, setPrevSrc] = useState(media.src);

  if (prevSrc !== media.src) {
    setPrevSrc(media.src);
    setFailed(false);
    setPosterFailed(false);
    setBuffering(false);
    setSkipReady(false);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => setSkipReady(true), SKIP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [media.src]);

  const handleError = useCallback(() => {
    setFailed(true);
    setBuffering(false);
  }, []);

  const handlePosterError = useCallback(() => {
    setPosterFailed(true);
  }, []);

  const showFallback = reducedMotion || failed;

  return (
    <div
      className={styles.cinematic}
      role="group"
      aria-label={PLAYER_LABEL[language]}
    >
      <div className={styles.mediaWrap}>
        {showFallback ? (
          !posterFailed ? (
            <Image
              className={styles.media}
              src={media.poster}
              alt={media.alt[language]}
              fill
              sizes="100vw"
              unoptimized
              onError={handlePosterError}
            />
          ) : null
        ) : media.kind === 'video' ? (
          <video
            className={styles.media}
            src={media.src}
            poster={media.poster}
            preload="none"
            muted
            playsInline
            autoPlay={autoPlay}
            controls={false}
            aria-label={media.alt[language]}
            onLoadStart={() => setBuffering(true)}
            onWaiting={() => setBuffering(true)}
            onCanPlay={() => setBuffering(false)}
            onPlaying={() => setBuffering(false)}
            onError={handleError}
          />
        ) : (
          <Image
            className={styles.media}
            src={media.src}
            alt={media.alt[language]}
            fill
            sizes="100vw"
            unoptimized
            onError={handleError}
          />
        )}
        {buffering && !showFallback && (
          <p className={styles.buffering} role="status">
            BUFFERING FEED…
          </p>
        )}
        {caption && <p className={styles.caption}>{caption[language]}</p>}
      </div>
      {showFallback && <OutputLog lines={fallbackLines} language={language} />}
      {onSkip && skipReady && (
        <button type="button" className={styles.skip} onClick={onSkip}>
          {SKIP_LABEL[language]}
        </button>
      )}
    </div>
  );
}
