import type { ReactNode } from 'react';
import styles from './HQEnvironment.module.css';

type HQEnvironmentProps = {
  environment: ReactNode;
  terminal: ReactNode;
  character: ReactNode;
};

export function HQEnvironment({
  environment,
  terminal,
  character,
}: HQEnvironmentProps) {
  return (
    <div className={styles.frame}>
      <div className={styles.hq}>
        <section
          className={`${styles.zone} ${styles.terminal}`}
          aria-label="Terminal"
        >
          {terminal}
        </section>
        <section
          className={`${styles.zone} ${styles.character}`}
          aria-label="Panel de personaje"
        >
          {character}
        </section>
        <section
          className={`${styles.zone} ${styles.environment}`}
          aria-label="Entorno y portafolio"
        >
          {environment}
        </section>
      </div>
    </div>
  );
}
