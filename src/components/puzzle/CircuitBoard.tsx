import type { Language, LocalizedText } from '@/types/content';
import type { PuzzleCellViewModel } from '@/types/ui';
import { PuzzleCell } from './PuzzleCell';
import styles from './CircuitBoard.module.css';

const BOARD_LABEL: LocalizedText = {
  es: 'Tablero de circuitos',
  en: 'Circuit board',
};

type CircuitBoardProps = {
  nodes: PuzzleCellViewModel[];
  columns: number;
  language?: Language;
  onSelect?: (cellId: string) => void;
};

export function CircuitBoard({
  nodes,
  columns,
  language = 'es',
  onSelect,
}: CircuitBoardProps) {
  return (
    <div
      className={styles.board}
      role="group"
      aria-label={BOARD_LABEL[language]}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {nodes.map((node) => (
        <PuzzleCell
          key={node.id}
          cell={node}
          language={language}
          onActivate={
            onSelect && node.interactive !== false ? () => onSelect(node.id) : undefined
          }
          pressed={node.pressed}
        />
      ))}
    </div>
  );
}
