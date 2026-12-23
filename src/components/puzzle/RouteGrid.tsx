import type { Language, LocalizedText } from '@/types/content';
import type { PuzzleCellViewModel } from '@/types/ui';
import { PuzzleCell } from './PuzzleCell';
import styles from './RouteGrid.module.css';

const BOARD_LABEL: LocalizedText = {
  es: 'Red de rutas',
  en: 'Route network',
};

type RouteGridProps = {
  cells: PuzzleCellViewModel[];
  columns: number;
  language?: Language;
  onSelect?: (cellId: string) => void;
};

export function RouteGrid({
  cells,
  columns,
  language = 'es',
  onSelect,
}: RouteGridProps) {
  return (
    <div
      className={styles.board}
      role="group"
      aria-label={BOARD_LABEL[language]}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {cells.map((cell) => (
        <PuzzleCell
          key={cell.id}
          cell={cell}
          language={language}
          onActivate={
            onSelect && cell.interactive !== false ? () => onSelect(cell.id) : undefined
          }
          pressed={cell.pressed}
        />
      ))}
    </div>
  );
}
