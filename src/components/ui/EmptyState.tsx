import type { Language, LocalizedText } from '@/types/content';
import styles from './EmptyState.module.css';

type EmptyStateProps = {
  message: LocalizedText;
  language?: Language;
};

const PREFIX = 'SYSTEM >';

export function EmptyState({ message, language = 'es' }: EmptyStateProps) {
  return (
    <p className={styles.message}>
      <span className={styles.prefix} aria-hidden="true">
        {PREFIX}
      </span>{' '}
      {message[language]}
    </p>
  );
}
