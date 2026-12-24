import type { ReactNode } from 'react';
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
  children?: ReactNode;
};

export function Terminal({
  lines,
  actions = [],
  language = 'es',
  onSelect,
  children,
}: TerminalProps) {
  return (
    <div
      className={styles.terminal}
      tabIndex={-1}
      data-story-terminal
    >
      <header className={styles.header}>
        <h2 className={styles.title}>TERMINAL</h2>
      </header>
      {lines.length > 0 ? <OutputLog lines={lines} language={language} /> : null}
      {children ? <div className={styles.content}>{children}</div> : null}
      <ActionList actions={actions} language={language} onSelect={onSelect} />
    </div>
  );
}
