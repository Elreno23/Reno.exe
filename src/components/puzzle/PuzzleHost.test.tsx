import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LocalizedText } from '@/types/content';
import { PuzzleHost } from './PuzzleHost';

const t = (es: string, en: string): LocalizedText => ({ es, en });

describe('PuzzleHost', () => {
  it('traps keyboard focus inside the active puzzle and restores the origin on unmount', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<button type="button">Origen</button>);
    const origin = screen.getByRole('button', { name: 'Origen' });
    origin.focus();

    const result = render(
      <PuzzleHost
        title={t('Puzzle', 'Puzzle')}
        instructions={t('Conecta', 'Connect')}
        hint={t('Pista', 'Hint')}
        actions={[{ id: 'next', label: t('Siguiente', 'Next'), variant: 'primary' }]}
        language="es"
        trapFocus
        onSelect={onSelect}
      >
        <button type="button">Celda</button>
      </PuzzleHost>,
    );

    const cell = screen.getByRole('button', { name: 'Celda' });
    const next = screen.getByRole('button', { name: 'Siguiente' });
    const summary = result.container.querySelector('summary');
    expect(cell).toHaveFocus();
    expect(summary).toBeInTheDocument();

    fireEvent.keyDown(cell, { key: 'Tab', shiftKey: true });
    expect(next).toHaveFocus();

    fireEvent.keyDown(next, { key: 'Tab' });
    expect(cell).toHaveFocus();

    await user.click(next);
    expect(onSelect).toHaveBeenCalledWith('next');

    result.unmount();
    expect(origin).toHaveFocus();
  });

  it('announces feedback and suggested hints without opening them automatically', () => {
    const result = render(
      <PuzzleHost
        title={t('Puzzle', 'Puzzle')}
        instructions={t('Conecta', 'Connect')}
        hint={t('Pista contextual', 'Contextual hint')}
        hintSuggested
        feedback={t('Fallo de conexión (3).', 'Connection fault (3).')}
        language="es"
      >
        <button type="button">Celda</button>
      </PuzzleHost>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Fallo de conexión (3).');
    expect(screen.getByText('· SUGERIDA')).toBeInTheDocument();
    const details = result.container.querySelector('details');
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText('Pista contextual')).toBeInTheDocument();
  });
});
