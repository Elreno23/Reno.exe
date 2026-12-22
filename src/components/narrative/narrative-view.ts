import type { NarrativeAction } from '@/engine/actions';
import type { SelectableOption } from '@/engine/selectors';
import type { LocalizedText, Speaker } from '@/types/content';
import type { NarrativeNode } from '@/types/narrative';
import type { ActionViewModel, TerminalLineViewModel } from '@/types/ui';

export const ADVANCE_ACTION_ID = 'narrative:advance';
export const PUZZLE_SKIP_ACTION_ID = 'narrative:puzzle-skip';
export const CHOICE_ACTION_PREFIX = 'narrative:choice:';

const CONTINUE_LABEL: LocalizedText = { es: 'Continuar ▸', en: 'Continue ▸' };
const SKIP_PUZZLE_LABEL: LocalizedText = { es: 'Saltar puzzle', en: 'Skip puzzle' };

export type NarrativeTerminalView = {
  lines: TerminalLineViewModel[];
  actions: ActionViewModel[];
};

function toLines(
  nodeId: string,
  speaker: Speaker,
  texts: readonly LocalizedText[],
): TerminalLineViewModel[] {
  return texts.map((text, index) => ({
    id: `${nodeId}:line:${index}`,
    speaker,
    text,
  }));
}

function continueAction(): ActionViewModel {
  return { id: ADVANCE_ACTION_ID, label: CONTINUE_LABEL, variant: 'primary' };
}

export function buildTerminalView(
  node: NarrativeNode,
  selectableOptions: readonly SelectableOption[],
): NarrativeTerminalView {
  switch (node.kind) {
    case 'dialogue':
      return {
        lines: toLines(node.id, node.speaker, node.lines),
        actions: [continueAction()],
      };

    case 'scene':
      return {
        lines: toLines(node.id, 'system', node.lines),
        actions: [continueAction()],
      };

    case 'cinematic':
      return {
        lines: [
          ...(node.caption
            ? [{ id: `${node.id}:caption`, speaker: 'system' as const, text: node.caption }]
            : []),
          ...toLines(node.id, 'system', node.fallbackLines),
        ],
        actions: [continueAction()],
      };

    case 'choice':
      return {
        lines: [{ id: `${node.id}:prompt`, speaker: 'system', text: node.prompt }],
        actions: selectableOptions.map(({ index, option }) => ({
          id: `${CHOICE_ACTION_PREFIX}${index}`,
          label: option.label,
          variant: 'primary' as const,
        })),
      };

    case 'puzzle':
      return {
        lines: toLines(node.id, 'system', [node.prompt, node.instructions]),
        actions: [
          { id: PUZZLE_SKIP_ACTION_ID, label: SKIP_PUZZLE_LABEL, variant: 'secondary' },
        ],
      };

    case 'ending':
      return {
        lines: toLines(node.id, 'system', [node.title, ...node.epilogue]),
        actions: [],
      };
  }
}

export function resolveNarrativeAction(actionId: string): NarrativeAction | null {
  if (actionId === ADVANCE_ACTION_ID) return { type: 'ADVANCE' };
  if (actionId === PUZZLE_SKIP_ACTION_ID) return { type: 'PUZZLE_SKIPPED' };

  if (actionId.startsWith(CHOICE_ACTION_PREFIX)) {
    const rawIndex = actionId.slice(CHOICE_ACTION_PREFIX.length);
    if (/^\d+$/.test(rawIndex)) {
      return { type: 'CHOOSE_OPTION', optionIndex: Number(rawIndex) };
    }
  }

  return null;
}
