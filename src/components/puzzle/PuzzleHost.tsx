import type { ReactNode } from 'react';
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

type PuzzleHostProps = {
  title: LocalizedText;
  instructions: LocalizedText;
  children: ReactNode;
  hint?: LocalizedText;
  hintSuggested?: boolean;
  feedback?: LocalizedText;
  actions?: ActionViewModel[];
  language?: Language;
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
}: PuzzleHostProps) {
  return (
    <section className={styles.host} aria-label={title[language]}>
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
              <span className={styles.suggested} aria-hidden="true">
                {' '}
                {SUGGESTED_LABEL[language]}
              </span>
            )}
          </summary>
          <p className={styles.hintText}>{hint[language]}</p>
        </details>
      )}
      <ActionList actions={actions} language={language} />
    </section>
  );
}
