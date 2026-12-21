import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PuzzleCellViewModel } from '@/types/ui';
import { PuzzleCell } from './PuzzleCell';

const LABEL = { es: 'Nodo A', en: 'Node A' };

function makeCell(state: PuzzleCellViewModel['state']): PuzzleCellViewModel {
  return { id: 'cell', label: LABEL, state };
}

describe('PuzzleCell', () => {
  it('renders the visible label and the localized state for screen readers', () => {
    render(<PuzzleCell cell={makeCell('connected')} language="es" />);
    expect(screen.getByText('Nodo A')).toBeInTheDocument();
    expect(screen.getAllByText('Conectado')).toHaveLength(2);
  });

  it('exposes the idle state text', () => {
    render(<PuzzleCell cell={makeCell('idle')} language="en" />);
    expect(screen.getAllByText('Idle')).toHaveLength(2);
  });

  it('exposes the error state text', () => {
    render(<PuzzleCell cell={makeCell('error')} language="en" />);
    expect(screen.getAllByText('Error')).toHaveLength(2);
  });

  it('renders without a visible label when label is omitted', () => {
    render(<PuzzleCell cell={{ id: 'bare', state: 'idle' }} language="es" />);
    expect(screen.queryByText('Nodo A')).not.toBeInTheDocument();
    expect(screen.getAllByText('Inactivo')).toHaveLength(2);
  });
});
