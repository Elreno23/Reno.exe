import type { ReactElement } from 'react';
import type { Language, LocalizedText } from '@/types/content';
import type { PuzzleCellState, PuzzleCellViewModel } from '@/types/ui';
import styles from './PuzzleCell.module.css';

const STATE_LABEL: Record<PuzzleCellState, LocalizedText> = {
  idle: { es: 'Inactivo', en: 'Idle' },
  active: { es: 'Activo', en: 'Active' },
  connected: { es: 'Conectado', en: 'Connected' },
  blocked: { es: 'Bloqueado', en: 'Blocked' },
  error: { es: 'Error', en: 'Error' },
};

const ICONS: Record<PuzzleCellState, ReactElement> = {
  idle: (
    <rect
      x="2.5"
      y="2.5"
      width="7"
      height="7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  ),
  active: <path d="M6 1.5 10.5 6 6 10.5 1.5 6Z" />,
  connected: (
    <path
      d="M2 6.2 4.6 8.8 10 3.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  blocked: (
    <>
      <rect x="3" y="5.5" width="6" height="4.5" />
      <path
        d="M4.2 5.5V4.3a1.8 1.8 0 0 1 3.6 0v1.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </>
  ),
  error: (
    <path
      d="M3 3 9 9M9 3 3 9"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  ),
};

type PuzzleCellProps = {
  cell: PuzzleCellViewModel;
  language?: Language;
  onActivate?: () => void;
  disabled?: boolean;
  pressed?: boolean;
};

export function PuzzleCell({
  cell,
  language = 'es',
  onActivate,
  disabled = false,
  pressed,
}: PuzzleCellProps) {
  const content = (
    <>
      <svg
        className={styles.icon}
        viewBox="0 0 12 12"
        width="12"
        height="12"
        aria-hidden="true"
        focusable="false"
      >
        {ICONS[cell.state]}
      </svg>
      {cell.label && <span className={styles.label}>{cell.label[language]}</span>}
      <span className={styles.stateTag} aria-hidden="true">
        {STATE_LABEL[cell.state][language]}
      </span>
      <span className="sr-only">{STATE_LABEL[cell.state][language]}</span>
    </>
  );

  if (!onActivate) {
    return (
      <div className={styles.cell} data-state={cell.state}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={styles.cell}
      data-state={cell.state}
      disabled={disabled}
      aria-pressed={pressed}
      onClick={onActivate}
    >
      {content}
    </button>
  );
}
