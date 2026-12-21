import type { ReactNode } from 'react';
import type { Language, LocalizedText } from '@/types/content';
import styles from './HQEnvironment.module.css';

const REGION_LABELS: Record<'terminal' | 'character' | 'environment', LocalizedText> = {
  terminal: { es: 'Terminal', en: 'Terminal' },
  character: { es: 'Panel de personaje', en: 'Character panel' },
  environment: { es: 'Entorno y portafolio', en: 'Environment and portfolio' },
};

type HQEnvironmentProps = {
  environment: ReactNode;
  terminal: ReactNode;
  character: ReactNode;
  language?: Language;
};

export function HQEnvironment({
  environment,
  terminal,
  character,
  language = 'es',
}: HQEnvironmentProps) {
  return (
    <div className={styles.frame}>
      <div className={styles.hq}>
        <section
          className={`${styles.zone} ${styles.terminal}`}
          aria-label={REGION_LABELS.terminal[language]}
        >
          {terminal}
        </section>
        <section
          className={`${styles.zone} ${styles.character}`}
          aria-label={REGION_LABELS.character[language]}
        >
          {character}
        </section>
        <section
          className={`${styles.zone} ${styles.environment}`}
          aria-label={REGION_LABELS.environment[language]}
        >
          {environment}
        </section>
      </div>
    </div>
  );
}
