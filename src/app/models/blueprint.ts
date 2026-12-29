export type GoalPhase = 'before' | 'dry_run' | 'execute' | 'after';

export type FearBucket = 'constraint' | 'contingency' | 'parked';

export type MentorPosture = 'steady' | 'lean_in' | 'listening' | 'nod' | 'reflect';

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
  /** ELI5 -> pro zoomable physical instructions */
  proRungs: MicroRung[];
  /** Optional readiness gate this step satisfies */
  gateId?: string;
  /** Quiet 2-6 word glance shown on the mentor beside the step */
  mentorCue: string;
  /** If true, collapses to a calm 1-liner after the user completes at least one run */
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
  /** Simple icon identifier mapped in UI so blueprints remain pure JSON-serializable data */
  icon: 'pine' | 'utensils' | 'wrench' | 'compass';
  gates: ReadinessGate[];
  steps: GoalStep[];
  presetFears: Omit<FearItem, 'resolved' | 'isPreset'>[];
  debriefPrompts: DebriefPrompt[];
  /** Optional mentor glances tuned to the domain */
  postureGlances?: Partial<Record<MentorPosture, string>>;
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
  /** Custom user fears + override states for presets */
  fears: FearItem[];
  dismissedPresetFearIds: string[];
  debriefDraft: Record<string, string>;
  runsCompleted: number;
  runLog: CompletedRun[];
  /** Manual preview toggle so a first-time visitor can test Run #2 fading wheels */
  previewRepeatMode: boolean;
}
