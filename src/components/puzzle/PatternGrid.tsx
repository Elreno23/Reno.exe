import type { Language, LocalizedText } from '@/types/content';
import type { PuzzleCellViewModel } from '@/types/ui';
import { PuzzleCell } from './PuzzleCell';
import styles from './PatternGrid.module.css';

const BOARD_LABEL: LocalizedText = {
  es: 'Reconstrucción de patrón',
  en: 'Pattern reconstruction',
};

type PatternGridProps = {
  cells: PuzzleCellViewModel[];
  columns: number;
  language?: Language;
  onSelect?: (cellId: string) => void;
};

export function PatternGrid({
  cells,
  columns,
  language = 'es',
  onSelect,
}: PatternGridProps) {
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
