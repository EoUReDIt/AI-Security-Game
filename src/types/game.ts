export type BlockCategory = 'trigger' | 'control' | 'response';

export type SpriteType =
  | 'email'
  | 'packet'
  | 'ai_prompt'
  | 'login_burst'
  | 'crate'
  | 'usb'
  | 'visitor'
  | 'backup'
  | 'policy_scroll';

export type StageTheme =
  | 'gatehouse'
  | 'watchtower'
  | 'blueprint'
  | 'soc_command'
  | 'ledger';

export type BreachVisual =
  | 'payroll_leak'
  | 'crate_shatter'
  | 'usb_virus'
  | 'server_smoke'
  | 'login_flood'
  | 'ransom_lock'
  | 'budget_drain'
  | 'data_siphon';

export interface NarrationClip {
  id: string;
  text: string; // <= 25 words per chunk for ADHD & older-learner scannability
  audioUrl?: string; // Optional pre-rendered audiobook/TTS .mp3 or .ogg path
  highlightTargetId?: string;
}

export type NarrationRate = 0.85 | 1.0 | 1.25 | 1.5;

export interface AudioNarrationState {
  isSpeaking: boolean;
  isPaused: boolean;
  activeClipId: string | null;
  activeHighlightId: string | null;
  activeText: string | null;
  rate: NarrationRate;
  autoRead: boolean;
}

export interface AudioNarrationService {
  speak(clipId: string): Promise<void>;
  speakText(text: string, highlightTargetId?: string): Promise<void>;
  pause(): void;
  resume(): void;
  stop(): void;
  replay(): Promise<void>;
  setRate(rate: NarrationRate): void;
  setAutoRead(enabled: boolean): void;
  getState(): AudioNarrationState;
  subscribe(listener: (state: AudioNarrationState) => void): () => void;
}

export interface AcronymEntry {
  term: string;
  expansion: string;
  analogy: string; // 1-sentence plain-English analogy
  domain: 1 | 2 | 3 | 4 | 5;
  ttsClipId: string;
}

export interface ScratchBlock {
  id: string;
  label: string;
  shortHint: string;
  category: BlockCategory;
  acronyms?: string[];
  ttsClipId: string;
  effectTag: string;
  /** If true, this overly broad control blocks benign traffic too (false positive). */
  causesFalsePositive?: boolean;
  /** For conditional SOAR blocks: this trigger scopes downstream response effects to events matching triggerTag. */
  conditionTag?: string;
  /** If true, this response action causes false positives on benign traffic unless paired with the right trigger condition. */
  requiresSafeTriggerTag?: string;
  /** Optional custom icon key for dual-coding */
  iconKey:
    | 'filter'
    | 'shield'
    | 'lock'
    | 'ban'
    | 'database'
    | 'hash'
    | 'key'
    | 'bolt'
    | 'bell'
    | 'wall'
    | 'cloud'
    | 'scale'
    | 'file'
    | 'usb'
    | 'eye';
}

export interface PacketOrEvent {
  id: string;
  label: string;
  spriteType: SpriteType;
  isMalicious: boolean;
  threatTag: string;
  requiredEffects: string[];
  /** Optional trigger condition tag (e.g., for World 4 SOAR threshold checks). */
  matchesTriggerTag?: string;
  /** For benign events that still trip overly sensitive triggers (e.g., 1 typo login). */
  tripsBroadTriggerTag?: string;
  breachVisual?: BreachVisual;
  blockedCaption: string;
  allowedCaption: string;
  breachCaption: string;
  falsePositiveCaption: string;
}

export interface LevelTicket {
  id: string;
  worldId: number;
  domain: 1 | 2 | 3 | 4 | 5;
  objectiveCode: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  pipelineEventLabel: string;
  stageTheme: StageTheme;
  stageTargetName: string;
  briefingClipId: string;
  availableBlocks: ScratchBlock[];
  maxSlots: number;
  slotPrompts?: string[];
  testCases: PacketOrEvent[];
  passClipId: string;
  failHintClipIds: Record<string, string>;
  hintClipIds: string[];
  keyTakeaway: string;
  featured?: boolean;
}

export interface WorldInfo {
  id: number;
  name: string;
  domainCode: string;
  domainTitle: string;
  examWeight: string;
  theme: StageTheme;
  mechanicSummary: string;
  accentHex: string;
}

export type StepOutcome = 'blocked' | 'allowed' | 'breach' | 'false_positive';

export interface SimulationStepEvent {
  stepIndex: number;
  testCase: PacketOrEvent;
  outcome: StepOutcome;
  matchedBlockIds: string[];
  caption: string;
  failHintClipId?: string;
  breachVisual?: BreachVisual;
}

export interface SimulationResult {
  passed: boolean;
  steps: SimulationStepEvent[];
  summaryClipId: string;
  failedReasonTag?: string;
}
