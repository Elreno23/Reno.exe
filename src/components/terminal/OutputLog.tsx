'use client';

import { useCallback, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useTypewriter } from '@/hooks/useTypewriter';
import type { Language, LocalizedText } from '@/types/content';
import type { Speaker, TerminalLineViewModel } from '@/types/ui';
import { EmptyState } from '../ui/EmptyState';
import styles from './OutputLog.module.css';

const SPEAKER_LABEL: Record<Speaker, string> = {
  reno: 'RENO',
  skynet: 'SKYNET',
  system: 'SYSTEM',
};

const REGION_LABEL: LocalizedText = {
  es: 'Salida de terminal',
  en: 'Terminal output',
};

const EMPTY_MESSAGE: LocalizedText = {
  es: 'Sin actividad en la terminal.',
  en: 'No terminal activity.',
};

type OutputLogProps = {
  lines: TerminalLineViewModel[];
  language?: Language;
};

type TypedLineProps = {
  id: string;
  speaker: Speaker;
  text: string;
  onComplete: (id: string, announcement: string) => void;
};

function TypedLine({ id, speaker, text, onComplete }: TypedLineProps) {
  const announcement = `${SPEAKER_LABEL[speaker]}: ${text}`;
  const handleDone = useCallback(() => {
    onComplete(id, announcement);
  }, [onComplete, id, announcement]);
  const displayed = useTypewriter(text, handleDone);

  return (
    <p className={styles.line} data-speaker={speaker}>
      <span className={styles.speaker} aria-hidden="true">
        {SPEAKER_LABEL[speaker]} &gt;
      </span>
      <span className={styles.text}>
        <span aria-hidden="true">{displayed}</span>
        <span className="sr-only">{announcement}</span>
      </span>
    </p>
  );
}

export function OutputLog({ lines, language = 'es' }: OutputLogProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [liveMessage, setLiveMessage] = useState('');

  const handleComplete = useCallback((id: string, announcement: string) => {
    setCompletedIds((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    );
    setLiveMessage(announcement);
  }, []);

  const activeLine = reducedMotion
    ? undefined
    : lines.find((line) => {
        const text = line.text[language];
        return text.length > 0 && !completedIds.includes(line.id);
      });

  return (
    <div
      className={styles.output}
      role="region"
      aria-label={REGION_LABEL[language]}
      tabIndex={0}
    >
      {lines.length === 0 ? (
        <EmptyState message={EMPTY_MESSAGE} language={language} />
      ) : (
        lines.map((line) => {
          const text = line.text[language];
          const speaker = `${SPEAKER_LABEL[line.speaker]} >`;

          if (!reducedMotion && activeLine?.id === line.id) {
            return (
              <TypedLine
                key={line.id}
                id={line.id}
                speaker={line.speaker}
                text={text}
                onComplete={handleComplete}
              />
            );
          }

          const isVisible =
            reducedMotion ||
            text.length === 0 ||
            completedIds.includes(line.id);

          if (isVisible) {
            return (
              <p key={line.id} className={styles.line} data-speaker={line.speaker}>
                <span className={styles.speaker}>{speaker}</span>
                <span className={styles.text}>{text}</span>
              </p>
            );
          }

          return (
            <p key={line.id} className={styles.line} data-speaker={line.speaker}>
              <span className="sr-only">
                {`${SPEAKER_LABEL[line.speaker]}: ${text}`}
              </span>
            </p>
          );
        })
      )}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    </div>
  );
}
