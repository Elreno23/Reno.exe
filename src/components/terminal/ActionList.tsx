'use client';

import type { Language, LocalizedText } from '@/types/content';
import type { ActionViewModel } from '@/types/ui';
import styles from './ActionList.module.css';

const GROUP_LABEL: LocalizedText = {
  es: 'Acciones disponibles',
  en: 'Available actions',
};

type ActionListProps = {
  actions: ActionViewModel[];
  language?: Language;
  onSelect?: (actionId: string) => void;
};

function LockIcon() {
  return (
    <svg
      className={styles.lock}
      viewBox="0 0 10 10"
      width="10"
      height="10"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="4.5" width="6" height="4.5" />
      <path
        d="M3.2 4.5V3.2a1.8 1.8 0 0 1 3.6 0v1.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function ActionList({
  actions,
  language = 'es',
  onSelect,
}: ActionListProps) {
  if (actions.length === 0) {
    return null;
  }

  return (
    <div
      className={styles.actions}
      role="group"
      aria-label={GROUP_LABEL[language]}
    >
      {actions.map((action) => {
        const primary = action.variant === 'primary';
        const unavailable = action.disabled || action.loading;
        const className = primary
          ? `${styles.action} ${styles.primary}`
          : `${styles.action} ${styles.secondary}`;

        return (
          <button
            key={action.id}
            type="button"
            className={action.loading ? `${className} ${styles.loading}` : className}
            disabled={unavailable}
            aria-disabled={unavailable || undefined}
            aria-busy={action.loading || undefined}
            onClick={() => onSelect?.(action.id)}
          >
            <span className={styles.decor} aria-hidden="true">
              {primary ? '>' : '['}
            </span>
            {action.disabled && !action.loading && <LockIcon />}
            <span className={styles.label}>{action.label[language]}</span>
            {!primary && (
              <span className={styles.decor} aria-hidden="true">
                ]
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
