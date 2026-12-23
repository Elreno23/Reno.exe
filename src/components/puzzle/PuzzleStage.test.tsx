import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LocalizedText } from '@/types/content';
import type { PuzzleNode } from '@/types/narrative';
import { PuzzleStage } from './PuzzleStage';

const t = (text: string): LocalizedText => ({ es: text, en: text });

function createPuzzleNode(puzzleId: string): PuzzleNode {
  return {
    kind: 'puzzle',
    id: 'ch1.1',
    chapter: 'ch1',
    puzzleId,
    prompt: t('Repara el sistema'),
    instructions: t('Conecta el sistema'),
    hint: t('Sigue el flujo'),
    onSuccess: { next: 'ch1.2' },
    onMistake: { sets: { alert_raised: true } },
    onSkip: { sets: { time_lost: true }, next: 'ch1.2' },
  };
}

describe('PuzzleStage', () => {
  it('runs a route puzzle with mistakes, retry and success', async () => {
    const user = userEvent.setup();
    const onSolved = vi.fn();
    const onMistake = vi.fn();
    const onSkip = vi.fn();

    render(
      <PuzzleStage
        node={createPuzzleNode('route-1')}
        language="es"
        onSolved={onSolved}
        onMistake={onMistake}
        onSkip={onSkip}
      />,
    );

    expect(screen.queryByRole('button', { name: /Fuente/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Relé A/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Relé C/ }));
    await user.click(screen.getByRole('button', { name: /Relé D/ }));

    expect(onMistake).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Fallo de conexión (1)');

    await user.click(screen.getByRole('button', { name: /Reintentar/ }));
    expect(screen.getByRole('button', { name: /Relé C/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await user.click(screen.getByRole('button', { name: /Relé A/ }));
    await user.click(screen.getByRole('button', { name: /Relé B/ }));

    expect(onSolved).toHaveBeenCalledTimes(1);
    expect(onSkip).not.toHaveBeenCalled();
  });

  it('runs a pattern puzzle and keeps locked cells out of the tab order', async () => {
    const user = userEvent.setup();
    const onSolved = vi.fn();
    const onMistake = vi.fn();

    render(
      <PuzzleStage
        node={createPuzzleNode('pattern-1')}
        language="en"
        onSolved={onSolved}
        onMistake={onMistake}
        onSkip={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: /^C/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^G/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^D/ }));
    expect(onMistake).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Connection fault (1)');

    for (const label of [/^A/, /^B/, /^E/, /^H/, /^I/]) {
      await user.click(screen.getByRole('button', { name: label }));
    }

    expect(onSolved).toHaveBeenCalledTimes(1);
  });

  it('offers a safe skip path when a puzzle reference is unavailable', async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();

    render(
      <PuzzleStage
        node={createPuzzleNode('missing-puzzle')}
        language="es"
        onSolved={vi.fn()}
        onMistake={vi.fn()}
        onSkip={onSkip}
      />,
    );

    expect(screen.getByText(/No se pudo cargar esta interacción/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Saltar puzzle/ }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});
