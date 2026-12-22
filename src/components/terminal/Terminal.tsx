import type { Language } from '@/types/content';
import type { ActionViewModel, TerminalLineViewModel } from '@/types/ui';
import { ActionList } from './ActionList';
import { OutputLog } from './OutputLog';
import styles from './Terminal.module.css';

type TerminalProps = {
  lines: TerminalLineViewModel[];
  actions?: ActionViewModel[];
  language?: Language;
  onSelect?: (actionId: string) => void;
};

export function Terminal({ lines, actions = [], language = 'es', onSelect }: TerminalProps) {
  return (
    <div className={styles.terminal}>
      <header className={styles.header}>
        <h2 className={styles.title}>TERMINAL</h2>
      </header>
      <OutputLog lines={lines} language={language} />
      <ActionList actions={actions} language={language} onSelect={onSelect} />
    </div>
  );
}
