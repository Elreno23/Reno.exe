import type { Language, LocalizedText } from '@/types/content';
import type { CharacterViewModel } from '@/types/ui';
import { CharacterPortrait } from './CharacterPortrait';
import styles from './CharacterPanel.module.css';

const TITLE: LocalizedText = {
  es: 'PANEL DE PERSONAJE',
  en: 'CHARACTER PANEL',
};

type CharacterPanelProps = {
  character: CharacterViewModel;
  portraitAlt: LocalizedText;
  language?: Language;
};

export function CharacterPanel({
  character,
  portraitAlt,
  language = 'es',
}: CharacterPanelProps) {
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>{TITLE[language]}</h2>
      </header>
      <div className={styles.body}>
        <CharacterPortrait
          alt={portraitAlt}
          language={language}
          className={styles.portrait}
        />
        <div className={styles.info}>
          <h3 className={styles.name}>{character.name[language]}</h3>
          <p className={styles.role}>{character.role[language]}</p>
        </div>
      </div>
    </div>
  );
}
