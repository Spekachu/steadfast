export type GoalPhase = 'before' | 'dry_run' | 'execute' | 'after';

export type FearBucket = 'constraint' | 'contingency' | 'parked';

export interface StepDefault {
  label: string;
  detail: string;
  goodEnoughReason: string;
}

export interface StepAlternative {
  id: string;
  label: string;
  detail: string;
}

export interface MicroRung {
  id: string;
  action: string;
  why: string;
}

export interface GoalStep {
  id: string;
  phase: GoalPhase;
  title: string;
  summary: string;
  defaultChoice: StepDefault;
  alternatives?: StepAlternative[];
  /** Zoomable physical instructions shown on demand */
  proRungs: MicroRung[];
  /** Optional readiness gate this step satisfies */
  gateId?: string;
  /** If true, marks as familiar after completing at least one run */
  fadesOnRepeat?: boolean;
}

export interface ReadinessGate {
  id: string;
  label: string;
  shortRule: string;
}

export interface FearItem {
  id: string;
  text: string;
  bucket: FearBucket;
  response: string;
  promotedAction?: string;
  resolved?: boolean;
  isPreset?: boolean;
}

export interface DebriefPrompt {
  id: string;
  question: string;
  placeholder: string;
}

export interface GoalBlueprint {
  id: string;
  title: string;
  subtitle: string;
  domainLabel: string;
  commitmentWindow: string;
  outcomeLine: string;
  icon: 'pine' | 'utensils' | 'wrench' | 'compass';
  gates: ReadinessGate[];
  steps: GoalStep[];
  presetFears: Omit<FearItem, 'resolved' | 'isPreset'>[];
  debriefPrompts: DebriefPrompt[];
}

export interface CompletedRun {
  runNumber: number;
  completedAt: string;
  notes: Record<string, string>;
}

export interface GoalState {
  completedStepIds: string[];
  completedRungIds: string[];
  acceptedDefaultStepIds: string[];
  selectedAlternatives: Record<string, string>;
  fears: FearItem[];
  dismissedPresetFearIds: string[];
  debriefDraft: Record<string, string>;
  runsCompleted: number;
  runLog: CompletedRun[];
  previewRepeatMode: boolean;
}
