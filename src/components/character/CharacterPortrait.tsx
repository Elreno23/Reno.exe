import type { Language, LocalizedText } from '@/types/content';
import styles from './CharacterPortrait.module.css';

const CAPTION: LocalizedText = {
  es: 'ARTWORK PROVISIONAL',
  en: 'PLACEHOLDER ARTWORK',
};

type CharacterPortraitProps = {
  alt: LocalizedText;
  language?: Language;
  className?: string;
};

export function CharacterPortrait({
  alt,
  language = 'es',
  className,
}: CharacterPortraitProps) {
  return (
    <div
      className={className ? `${styles.frame} ${className}` : styles.frame}
    >
      <svg
        className={styles.art}
        viewBox="0 0 120 120"
        role="img"
        aria-label={alt[language]}
      >
        <circle cx="60" cy="46" r="14" />
        <path d="M28 108 C28 84 44 74 60 74 C76 74 92 84 92 108 Z" />
      </svg>
      <span className={styles.caption} aria-hidden="true">
        {CAPTION[language]}
      </span>
    </div>
  );
}
