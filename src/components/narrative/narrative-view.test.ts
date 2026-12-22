import { describe, expect, it } from 'vitest';
import type { LocalizedText } from '@/types/content';
import type { NarrativeNode, NarrativeOption } from '@/types/narrative';
import {
  ADVANCE_ACTION_ID,
  CHOICE_ACTION_PREFIX,
  PUZZLE_SKIP_ACTION_ID,
  buildTerminalView,
  resolveNarrativeAction,
} from './narrative-view';

const t = (es: string): LocalizedText => ({ es, en: es });

describe('buildTerminalView', () => {
  it('renders dialogue lines with the speaker and an advance action', () => {
    const node: NarrativeNode = {
      kind: 'dialogue',
      id: 'ch1.1',
      chapter: 'ch1',
      speaker: 'reno',
      lines: [t('Primera'), t('Segunda')],
      next: 'ch1.2',
    };

    const view = buildTerminalView(node, []);

    expect(view.lines).toEqual([
      { id: 'ch1.1:line:0', speaker: 'reno', text: t('Primera') },
      { id: 'ch1.1:line:1', speaker: 'reno', text: t('Segunda') },
    ]);
    expect(view.actions).toEqual([
      {
        id: ADVANCE_ACTION_ID,
        label: { es: 'Continuar ▸', en: 'Continue ▸' },
        variant: 'primary',
      },
    ]);
  });

  it('renders scene lines as system output', () => {
    const node: NarrativeNode = {
      kind: 'scene',
      id: 'ch1.1',
      chapter: 'ch1',
      effect: 'calm',
      lines: [t('La señal se estabiliza.')],
      next: 'ch1.2',
    };

    const view = buildTerminalView(node, []);

    expect(view.lines).toEqual([
      { id: 'ch1.1:line:0', speaker: 'system', text: t('La señal se estabiliza.') },
    ]);
    expect(view.actions.map((action) => action.id)).toEqual([ADVANCE_ACTION_ID]);
  });

  it('renders the choice prompt and the selectable options with their original indices', () => {
    const honest: NarrativeOption = { label: t('Honesto'), next: 'ch1.5' };
    const hidden: NarrativeOption = {
      label: t('Secreto'),
      next: 'ch1.6',
      conditions: [{ flag: 'identity_honest', equals: true }],
    };
    const silence: NarrativeOption = { label: t('Silencio'), next: 'ch1.7' };
    const node: NarrativeNode = {
      kind: 'choice',
      id: 'ch1.4',
      chapter: 'ch1',
      prompt: t('¿Quién eres?'),
      options: [honest, hidden, silence],
    };

    const view = buildTerminalView(node, [
      { index: 0, option: honest },
      { index: 2, option: silence },
    ]);

    expect(view.lines).toEqual([
      { id: 'ch1.4:prompt', speaker: 'system', text: t('¿Quién eres?') },
    ]);
    expect(view.actions.map((action) => action.id)).toEqual([
      `${CHOICE_ACTION_PREFIX}0`,
      `${CHOICE_ACTION_PREFIX}2`,
    ]);
    expect(view.actions.map((action) => action.label.es)).toEqual(['Honesto', 'Silencio']);
    expect(view.actions.every((action) => action.variant === 'primary')).toBe(true);
  });

  it('renders cinematic captions and fallback lines with an advance action', () => {
    const node: NarrativeNode = {
      kind: 'cinematic',
      id: 'ch1.1',
      chapter: 'ch1',
      media: {
        kind: 'video',
        src: '/cinematics/v1.mp4',
        poster: '/cinematics/v1.svg',
        alt: t('Ruinas nocturnas'),
      },
      caption: t('Señal detectada'),
      fallbackLines: [t('Sin señal de vídeo.')],
      next: 'ch1.2',
    };

    const view = buildTerminalView(node, []);

    expect(view.lines).toEqual([
      { id: 'ch1.1:caption', speaker: 'system', text: t('Señal detectada') },
      { id: 'ch1.1:line:0', speaker: 'system', text: t('Sin señal de vídeo.') },
    ]);
    expect(view.actions.map((action) => action.id)).toEqual([ADVANCE_ACTION_ID]);
  });

  it('renders puzzle nodes with a skip action as an interim path', () => {
    const node: NarrativeNode = {
      kind: 'puzzle',
      id: 'ch1.2',
      chapter: 'ch1',
      puzzleId: 'circuit-1',
      prompt: t('Repara el relay'),
      instructions: t('Conecta los nodos'),
      hint: t('Empieza por la izquierda'),
      onSuccess: { next: 'ch1.3' },
      onMistake: {},
      onSkip: { next: 'ch1.3' },
    };

    const view = buildTerminalView(node, []);

    expect(view.lines.map((line) => line.text.es)).toEqual([
      'Repara el relay',
      'Conecta los nodos',
    ]);
    expect(view.actions).toEqual([
      {
        id: PUZZLE_SKIP_ACTION_ID,
        label: { es: 'Saltar puzzle', en: 'Skip puzzle' },
        variant: 'secondary',
      },
    ]);
  });

  it('renders ending nodes as system lines without actions', () => {
    const node: NarrativeNode = {
      kind: 'ending',
      id: 'end-ally',
      title: t('ALIADO'),
      epilogue: [t('Primer párrafo'), t('Segundo párrafo')],
    };

    const view = buildTerminalView(node, []);

    expect(view.lines).toEqual([
      { id: 'end-ally:line:0', speaker: 'system', text: t('ALIADO') },
      { id: 'end-ally:line:1', speaker: 'system', text: t('Primer párrafo') },
      { id: 'end-ally:line:2', speaker: 'system', text: t('Segundo párrafo') },
    ]);
    expect(view.actions).toEqual([]);
  });
});

describe('resolveNarrativeAction', () => {
  it('maps action ids to engine actions', () => {
    expect(resolveNarrativeAction(ADVANCE_ACTION_ID)).toEqual({ type: 'ADVANCE' });
    expect(resolveNarrativeAction(PUZZLE_SKIP_ACTION_ID)).toEqual({ type: 'PUZZLE_SKIPPED' });
    expect(resolveNarrativeAction(`${CHOICE_ACTION_PREFIX}0`)).toEqual({
      type: 'CHOOSE_OPTION',
      optionIndex: 0,
    });
    expect(resolveNarrativeAction(`${CHOICE_ACTION_PREFIX}12`)).toEqual({
      type: 'CHOOSE_OPTION',
      optionIndex: 12,
    });
  });

  it('returns null for unknown or malformed ids', () => {
    expect(resolveNarrativeAction('narrative:unknown')).toBeNull();
    expect(resolveNarrativeAction(CHOICE_ACTION_PREFIX)).toBeNull();
    expect(resolveNarrativeAction(`${CHOICE_ACTION_PREFIX}abc`)).toBeNull();
    expect(resolveNarrativeAction(`${CHOICE_ACTION_PREFIX}-1`)).toBeNull();
    expect(resolveNarrativeAction(`${CHOICE_ACTION_PREFIX}1.5`)).toBeNull();
  });
});
