import type {
  Condition,
  EndingNode,
  FlagSets,
  NarrativeNode,
} from '@/types/narrative';
import { hasPuzzleInstance } from '../puzzles';
import {
  getFlagDefinition,
  isNarrativeFlag,
  isPuzzleConsequenceFlag,
  isValidFlagValue,
} from './flags';

export type NarrativeDataIssueCode =
  | 'duplicate-node-id'
  | 'invalid-chapter-node-id'
  | 'invalid-ending-id'
  | 'chapter-mismatch'
  | 'ending-in-chapters'
  | 'invalid-localized-text'
  | 'invalid-media-asset'
  | 'empty-choice-options'
  | 'choice-without-unconditional-option'
  | 'invalid-puzzle-id'
  | 'unknown-puzzle'
  | 'invalid-condition'
  | 'unknown-flag'
  | 'invalid-flag-value'
  | 'invalid-flag-sets'
  | 'missing-ending-conditions'
  | 'puzzle-flag-in-ending-condition'
  | 'missing-canonical-ending'
  | 'flag-never-conditioned'
  | 'flag-never-set';

export type NarrativeDataIssue = {
  code: NarrativeDataIssueCode;
  nodeId?: string;
  flag?: string;
  puzzleId?: string;
  field?: string;
};

export type NarrativeDataValidationOptions = {
  canonicalEndingIds?: readonly string[];
  checkFlagClosure?: boolean;
};

type ValidationContext = {
  issues: NarrativeDataIssue[];
  seenNodeIds: Set<string>;
  setFlags: Set<string>;
  conditionedFlags: Set<string>;
};

type ChapterNarrativeNode = Exclude<NarrativeNode, EndingNode>;

const CHAPTER_NODE_ID_PATTERN = /^ch([1-9]\d*)\.([1-9]\d*)$/;
const ENDING_ID_PATTERN = /^end-[a-z0-9]+(?:-[a-z0-9]+)*$/;

function createContext(): ValidationContext {
  return {
    issues: [],
    seenNodeIds: new Set(),
    setFlags: new Set(),
    conditionedFlags: new Set(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isLocalizedText(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return isNonEmptyString(value.es) && isNonEmptyString(value.en);
}

function isFlagScalar(value: unknown): boolean {
  if (typeof value === 'boolean' || typeof value === 'string') return true;
  return typeof value === 'number' && Number.isFinite(value);
}

function registerNodeId(nodeId: string, ctx: ValidationContext): void {
  if (ctx.seenNodeIds.has(nodeId)) {
    ctx.issues.push({ code: 'duplicate-node-id', nodeId });
    return;
  }
  ctx.seenNodeIds.add(nodeId);
}

function validateLocalizedText(
  ctx: ValidationContext,
  nodeId: string,
  field: string,
  value: unknown,
): void {
  if (!isLocalizedText(value)) {
    ctx.issues.push({ code: 'invalid-localized-text', nodeId, field });
  }
}

function validateLocalizedList(
  ctx: ValidationContext,
  nodeId: string,
  field: string,
  value: unknown,
): void {
  if (!Array.isArray(value) || value.length === 0) {
    ctx.issues.push({ code: 'invalid-localized-text', nodeId, field });
    return;
  }

  value.forEach((entry, index) => {
    if (!isLocalizedText(entry)) {
      ctx.issues.push({
        code: 'invalid-localized-text',
        nodeId,
        field: `${field}[${index}]`,
      });
    }
  });
}

function validateMediaAsset(
  ctx: ValidationContext,
  nodeId: string,
  value: unknown,
): void {
  if (!isRecord(value)) {
    ctx.issues.push({ code: 'invalid-media-asset', nodeId, field: 'media' });
    return;
  }

  if (value.kind !== 'video' && value.kind !== 'image') {
    ctx.issues.push({ code: 'invalid-media-asset', nodeId, field: 'media.kind' });
  }
  if (!isNonEmptyString(value.src)) {
    ctx.issues.push({ code: 'invalid-media-asset', nodeId, field: 'media.src' });
  }
  if (!isNonEmptyString(value.poster)) {
    ctx.issues.push({ code: 'invalid-media-asset', nodeId, field: 'media.poster' });
  }
  if (!isLocalizedText(value.alt)) {
    ctx.issues.push({ code: 'invalid-media-asset', nodeId, field: 'media.alt' });
  }
}

function validateConditions(
  ctx: ValidationContext,
  nodeId: string,
  field: string,
  conditions: readonly Condition[] | undefined,
  endingContext: boolean,
): void {
  if (conditions === undefined) return;
  if (!Array.isArray(conditions)) {
    ctx.issues.push({ code: 'invalid-condition', nodeId, field });
    return;
  }

  conditions.forEach((condition, index) => {
    const conditionField = `${field}[${index}]`;
    if (!isRecord(condition) || !isNonEmptyString(condition.flag)) {
      ctx.issues.push({ code: 'invalid-condition', nodeId, field: conditionField });
      return;
    }

    const flag = condition.flag;
    const definition = getFlagDefinition(flag);

    if (!definition) {
      ctx.issues.push({ code: 'unknown-flag', nodeId, flag });
    } else {
      ctx.conditionedFlags.add(flag);
      const equals = condition.equals;
      if (equals !== undefined) {
        if (!isFlagScalar(equals)) {
          ctx.issues.push({ code: 'invalid-condition', nodeId, field: conditionField });
        } else if (!isValidFlagValue(flag, equals)) {
          ctx.issues.push({ code: 'invalid-flag-value', nodeId, flag });
        }
      }
    }

    if (endingContext && isPuzzleConsequenceFlag(flag)) {
      ctx.issues.push({ code: 'puzzle-flag-in-ending-condition', nodeId, flag });
    }
  });
}

function validateFlagSets(
  ctx: ValidationContext,
  nodeId: string,
  field: string,
  sets: FlagSets | undefined,
): void {
  if (sets === undefined) return;
  if (!isRecord(sets)) {
    ctx.issues.push({ code: 'invalid-flag-sets', nodeId, field });
    return;
  }

  for (const [flag, value] of Object.entries(sets)) {
    if (!getFlagDefinition(flag)) {
      ctx.issues.push({ code: 'unknown-flag', nodeId, flag });
      continue;
    }

    ctx.setFlags.add(flag);
    if (!isValidFlagValue(flag, value)) {
      ctx.issues.push({ code: 'invalid-flag-value', nodeId, flag });
    }
  }
}

function validateChapterNodeId(node: ChapterNarrativeNode, ctx: ValidationContext): void {
  const match = CHAPTER_NODE_ID_PATTERN.exec(node.id);
  if (!match) {
    ctx.issues.push({ code: 'invalid-chapter-node-id', nodeId: node.id });
    return;
  }

  if (node.chapter !== `ch${match[1]}`) {
    ctx.issues.push({ code: 'chapter-mismatch', nodeId: node.id });
  }
}

function validateChapterNode(node: NarrativeNode, ctx: ValidationContext): void {
  registerNodeId(node.id, ctx);

  if (node.kind === 'ending') {
    ctx.issues.push({ code: 'ending-in-chapters', nodeId: node.id });
    return;
  }

  validateChapterNodeId(node, ctx);

  switch (node.kind) {
    case 'dialogue':
    case 'scene': {
      validateLocalizedList(ctx, node.id, 'lines', node.lines);
      validateFlagSets(ctx, node.id, 'onEnter', node.onEnter);
      break;
    }

    case 'choice': {
      validateLocalizedText(ctx, node.id, 'prompt', node.prompt);
      if (!Array.isArray(node.options) || node.options.length === 0) {
        ctx.issues.push({ code: 'empty-choice-options', nodeId: node.id });
        break;
      }

      let hasUnconditionalOption = false;
      node.options.forEach((option, index) => {
        const prefix = `options[${index}]`;
        validateLocalizedText(ctx, node.id, `${prefix}.label`, option.label);
        validateConditions(
          ctx,
          node.id,
          `${prefix}.conditions`,
          option.conditions,
          false,
        );
        validateFlagSets(ctx, node.id, `${prefix}.sets`, option.sets);

        if (!option.conditions || option.conditions.length === 0) {
          hasUnconditionalOption = true;
        }
      });

      if (!hasUnconditionalOption) {
        ctx.issues.push({
          code: 'choice-without-unconditional-option',
          nodeId: node.id,
        });
      }
      break;
    }

    case 'cinematic': {
      validateMediaAsset(ctx, node.id, node.media);
      if (node.caption !== undefined) {
        validateLocalizedText(ctx, node.id, 'caption', node.caption);
      }
      validateLocalizedList(ctx, node.id, 'fallbackLines', node.fallbackLines);
      validateFlagSets(ctx, node.id, 'onEnter', node.onEnter);
      break;
    }

    case 'puzzle': {
      if (!isNonEmptyString(node.puzzleId)) {
        ctx.issues.push({ code: 'invalid-puzzle-id', nodeId: node.id, field: 'puzzleId' });
      } else if (!hasPuzzleInstance(node.puzzleId)) {
        ctx.issues.push({
          code: 'unknown-puzzle',
          nodeId: node.id,
          puzzleId: node.puzzleId,
        });
      }
      validateLocalizedText(ctx, node.id, 'prompt', node.prompt);
      validateLocalizedText(ctx, node.id, 'instructions', node.instructions);
      validateLocalizedText(ctx, node.id, 'hint', node.hint);
      validateFlagSets(ctx, node.id, 'onSuccess.sets', node.onSuccess.sets);
      validateFlagSets(ctx, node.id, 'onMistake.sets', node.onMistake.sets);
      validateFlagSets(ctx, node.id, 'onSkip.sets', node.onSkip.sets);
      break;
    }
  }
}

function validateEndingNode(node: EndingNode, ctx: ValidationContext): void {
  registerNodeId(node.id, ctx);

  if (!ENDING_ID_PATTERN.test(node.id)) {
    ctx.issues.push({ code: 'invalid-ending-id', nodeId: node.id });
  }

  validateLocalizedText(ctx, node.id, 'title', node.title);
  validateLocalizedList(ctx, node.id, 'epilogue', node.epilogue);

  if (!node.conditions || (Array.isArray(node.conditions) && node.conditions.length === 0)) {
    ctx.issues.push({ code: 'missing-ending-conditions', nodeId: node.id });
    return;
  }

  validateConditions(ctx, node.id, 'conditions', node.conditions, true);
}

function validateFlagClosure(ctx: ValidationContext): void {
  for (const flag of ctx.setFlags) {
    if (isNarrativeFlag(flag) && !ctx.conditionedFlags.has(flag)) {
      ctx.issues.push({ code: 'flag-never-conditioned', flag });
    }
  }

  for (const flag of ctx.conditionedFlags) {
    if (!ctx.setFlags.has(flag)) {
      ctx.issues.push({ code: 'flag-never-set', flag });
    }
  }
}

export function validateChapterNodes(
  nodes: readonly NarrativeNode[],
): NarrativeDataIssue[] {
  const ctx = createContext();
  for (const node of nodes) validateChapterNode(node, ctx);
  return ctx.issues;
}

export function validateEndingNodes(nodes: readonly EndingNode[]): NarrativeDataIssue[] {
  const ctx = createContext();
  for (const node of nodes) validateEndingNode(node, ctx);
  return ctx.issues;
}

export function validateNarrativeData(
  chapters: readonly (readonly NarrativeNode[])[],
  endings: readonly EndingNode[],
  options: NarrativeDataValidationOptions = {},
): NarrativeDataIssue[] {
  const ctx = createContext();

  for (const chapterNodes of chapters) {
    for (const node of chapterNodes) validateChapterNode(node, ctx);
  }
  for (const ending of endings) validateEndingNode(ending, ctx);

  if (options.canonicalEndingIds) {
    const endingIds = new Set(endings.map((ending) => ending.id));
    for (const endingId of options.canonicalEndingIds) {
      if (!endingIds.has(endingId)) {
        ctx.issues.push({ code: 'missing-canonical-ending', nodeId: endingId });
      }
    }
  }

  if (options.checkFlagClosure ?? true) {
    validateFlagClosure(ctx);
  }

  return ctx.issues;
}
