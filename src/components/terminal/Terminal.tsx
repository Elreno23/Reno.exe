import type { Language } from '@/types/content';
import type { Speaker, TerminalLineViewModel } from '@/types/ui';
import styles from './Terminal.module.css';

const SPEAKER_LABEL: Record<Speaker, string> = {
  reno: 'RENO',
  skynet: 'SKYNET',
  system: 'SYSTEM',
};

type TerminalProps = {
  lines: TerminalLineViewModel[];
  language?: Language;
};

export function Terminal({ lines, language = 'es' }: TerminalProps) {
  return (
    <div className={styles.terminal}>
      <header className={styles.header}>
        <span className={styles.title}>TERMINAL</span>
      </header>
      <div
        className={styles.output}
        role="log"
        aria-live="polite"
        aria-label="Salida de terminal"
      >
        {lines.map((line) => (
          <p key={line.id} className={styles.line} data-speaker={line.speaker}>
            <span className={styles.speaker}>
              {SPEAKER_LABEL[line.speaker]} &gt;
            </span>
            <span className={styles.text}>{line.text[language]}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
