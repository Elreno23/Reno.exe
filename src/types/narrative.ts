import type { LocalizedText, MediaAsset, Speaker } from './content';

export const NARRATIVE_STATE_VERSION = 1;

export type ChapterId = string;
export type NodeId = string;
export type EndingId = string;

export type FlagValue = boolean | number | string;
export type FlagSets = Record<string, FlagValue>;
export type NarrativeFlags = Record<string, FlagValue>;

export type Condition = {
  flag: string;
  equals?: FlagValue;
};

export type NarrativeOption = {
  label: LocalizedText;
  next: NodeId | EndingId;
  sets?: FlagSets;
  conditions?: Condition[];
};

export type SceneEffect = 'skynet' | 'alert' | 'calm';

export type DialogueNode = {
  kind: 'dialogue';
  id: NodeId;
  chapter: ChapterId;
  speaker: Speaker;
  lines: LocalizedText[];
  onEnter?: FlagSets;
  next: NodeId | EndingId;
};

export type SceneNode = {
  kind: 'scene';
  id: NodeId;
  chapter: ChapterId;
  effect: SceneEffect;
  lines: LocalizedText[];
  onEnter?: FlagSets;
  next: NodeId | EndingId;
};

export type ChoiceNode = {
  kind: 'choice';
  id: NodeId;
  chapter: ChapterId;
  prompt: LocalizedText;
  options: NarrativeOption[];
};

export type CinematicNode = {
  kind: 'cinematic';
  id: NodeId;
  chapter: ChapterId;
  media: MediaAsset;
  caption?: LocalizedText;
  fallbackLines: LocalizedText[];
  onEnter?: FlagSets;
  next: NodeId | EndingId;
};

export type PuzzleNode = {
  kind: 'puzzle';
  id: NodeId;
  chapter: ChapterId;
  puzzleId: string;
  prompt: LocalizedText;
  instructions: LocalizedText;
  hint: LocalizedText;
  onSuccess: { sets?: FlagSets; next: NodeId | EndingId };
  onMistake: { sets?: FlagSets };
  onSkip: { sets?: FlagSets; next: NodeId | EndingId };
};

export type EndingNode = {
  kind: 'ending';
  id: EndingId;
  conditions?: Condition[];
  title: LocalizedText;
  epilogue: LocalizedText[];
  achievement?: string;
};

export type NarrativeNode =
  | DialogueNode
  | SceneNode
  | ChoiceNode
  | CinematicNode
  | PuzzleNode
  | EndingNode;

export type HistoryEntry = {
  nodeId: NodeId;
  chosenLabel?: string;
  at: number;
};

export type NarrativeState = {
  version: number;
  currentNodeId: NodeId;
  chapter: ChapterId;
  flags: NarrativeFlags;
  visitedNodeIds: NodeId[];
  history: HistoryEntry[];
  reachedEndingId?: EndingId;
  unlockedEndings: EndingId[];
  completed: boolean;
};
