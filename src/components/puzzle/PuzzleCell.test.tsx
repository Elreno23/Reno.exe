import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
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

  it('exposes an actionable button with pressed state when activation is provided', async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();

    const { rerender } = render(
      <PuzzleCell
        cell={makeCell('idle')}
        language="en"
        onActivate={onActivate}
        pressed={false}
      />,
    );

    const button = screen.getByRole('button', { name: /Node A/ });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    await user.click(button);
    expect(onActivate).toHaveBeenCalledTimes(1);

    rerender(
      <PuzzleCell
        cell={makeCell('idle')}
        language="en"
        onActivate={onActivate}
        pressed
        disabled
      />,
    );
    expect(screen.getByRole('button', { name: /Node A/ })).toBeDisabled();
  });
});
