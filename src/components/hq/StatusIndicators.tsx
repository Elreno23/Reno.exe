import type { ReactNode } from 'react';
import type { Language, LocalizedText } from '@/types/content';
import type {
  HqStatusViewModel,
  IndicatorShape,
  StatusIndicatorViewModel,
} from '@/types/ui';
import styles from './StatusIndicators.module.css';

const REGION_LABEL: LocalizedText = {
  es: 'Indicadores de estado',
  en: 'Status indicators',
};

const SHAPES: Record<IndicatorShape, ReactNode> = {
  dot: <circle cx="5" cy="5" r="3.5" />,
  triangle: <path d="M5 1.2 9 8.5H1Z" />,
  square: <rect x="1.5" y="1.5" width="7" height="7" />,
  diamond: <path d="M5 0.8 9.2 5 5 9.2 0.8 5Z" />,
};

type StatusIndicatorsProps = {
  status: HqStatusViewModel;
  language?: Language;
};

function Indicator({
  indicator,
  language,
}: {
  indicator: StatusIndicatorViewModel;
  language: Language;
}) {
  return (
    <li className={styles.indicator} data-tone={indicator.tone}>
      <svg
        className={styles.icon}
        viewBox="0 0 10 10"
        width="9"
        height="9"
        aria-hidden="true"
        focusable="false"
      >
        {SHAPES[indicator.shape]}
      </svg>
      <span className={styles.label}>{indicator.label[language]}</span>
      <span className={styles.value}>{indicator.value[language]}</span>
    </li>
  );
}

export function StatusIndicators({
  status,
  language = 'es',
}: StatusIndicatorsProps) {
  const indicators = [status.connection, status.surveillance, status.threat];

  return (
    <ul className={styles.status} aria-label={REGION_LABEL[language]}>
      {indicators.map((indicator) => (
        <Indicator
          key={indicator.id}
          indicator={indicator}
          language={language}
        />
      ))}
    </ul>
  );
}
