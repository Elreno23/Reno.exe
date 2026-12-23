'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import type { Language, LocalizedText } from '@/types/content';
import type { ActionViewModel } from '@/types/ui';
import { ActionList } from '../terminal/ActionList';
import { EmptyState } from '../ui/EmptyState';
import styles from './PuzzleHost.module.css';

const HINT_LABEL: LocalizedText = {
  es: 'PISTA',
  en: 'HINT',
};

const SUGGESTED_LABEL: LocalizedText = {
  es: '· SUGERIDA',
  en: '· SUGGESTED',
};

const FOCUSABLE_SELECTOR = [
  'button:not(:disabled)',
  'summary',
  'a[href]',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

type PuzzleHostProps = {
  title: LocalizedText;
  instructions: LocalizedText;
  children: ReactNode;
  hint?: LocalizedText;
  hintSuggested?: boolean;
  feedback?: LocalizedText;
  actions?: ActionViewModel[];
  language?: Language;
  trapFocus?: boolean;
  onSelect?: (actionId: string) => void;
};

export function PuzzleHost({
  title,
  instructions,
  children,
  hint,
  hintSuggested = false,
  feedback,
  actions = [],
  language = 'es',
  trapFocus = false,
  onSelect,
}: PuzzleHostProps) {
  const hostRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!trapFocus) return;

    const host = hostRef.current;
    if (!host) return;

    const origin =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusable = () =>
      Array.from(host.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).sort((a, b) => {
        if (a === b) return 0;
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

    const initial = getFocusable()[0];
    if (initial) initial.focus();
    else host.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        host.focus();
        return;
      }

      const current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const index = current ? focusable.indexOf(current) : -1;
      const lastIndex = focusable.length - 1;

      if (event.shiftKey) {
        if (index <= 0) {
          event.preventDefault();
          focusable[lastIndex]?.focus();
        }
        return;
      }

      if (index === -1 || index === lastIndex) {
        event.preventDefault();
        focusable[0]?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (origin && origin.isConnected && origin !== document.body) {
        origin.focus();
      } else {
        document.querySelector<HTMLElement>('[data-story-terminal]')?.focus();
      }
    };
  }, [trapFocus]);

  return (
    <section
      ref={hostRef}
      className={styles.host}
      aria-label={title[language]}
      tabIndex={trapFocus ? -1 : undefined}
    >
      <header className={styles.header}>
        <h3 className={styles.title}>{title[language]}</h3>
        <p className={styles.instructions}>{instructions[language]}</p>
      </header>
      <div className={styles.board}>{children}</div>
      {feedback && (
        <div className={styles.feedback} role="status">
          <EmptyState message={feedback} language={language} />
        </div>
      )}
      {hint && (
        <details
          className={styles.hint}
          data-suggested={hintSuggested || undefined}
        >
          <summary className={styles.hintToggle}>
            {`[${HINT_LABEL[language]}]`}
            {hintSuggested && (
              <span className={styles.suggested}> {SUGGESTED_LABEL[language]}</span>
            )}
          </summary>
          <p className={styles.hintText}>{hint[language]}</p>
        </details>
      )}
      <ActionList actions={actions} language={language} onSelect={onSelect} />
    </section>
  );
}
