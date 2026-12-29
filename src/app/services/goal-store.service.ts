import { Injectable, computed, signal } from '@angular/core';
import { BUILTIN_GOALS } from '../data/goals';
import type {
  CompletedRun,
  FearBucket,
  FearItem,
  GoalBlueprint,
  GoalState,
  MentorPosture,
} from '../models/blueprint';
import { FEAR_BUCKET_META, classifyCustomFear, mergeFears } from '../utils/fearSorter';
import {
  createEmptyGoalState,
  loadActiveGoalId,
  loadCustomGoals,
  loadGoalState,
  saveActiveGoalId,
  saveCustomGoals,
  saveGoalState,
} from '../utils/storage';

@Injectable({ providedIn: 'root' })
export class GoalStoreService {
  readonly customGoals = signal<GoalBlueprint[]>(loadCustomGoals());
  readonly allGoals = computed<GoalBlueprint[]>(() => [...BUILTIN_GOALS, ...this.customGoals()]);

  readonly activeGoalId = signal<string>(loadActiveGoalId(BUILTIN_GOALS[0].id));
  readonly activeGoal = computed<GoalBlueprint>(() => {
    const id = this.activeGoalId();
    return this.allGoals().find((g) => g.id === id) ?? BUILTIN_GOALS[0];
  });

  readonly state = signal<GoalState>(loadGoalState(this.activeGoal().id));

  readonly mentorPosture = signal<MentorPosture>('steady');
  readonly mentorOverrideCue = signal<string | null>(null);
  private cueTimer: ReturnType<typeof setTimeout> | null = null;

  readonly mergedFears = computed<FearItem[]>(() =>
    mergeFears(
      this.activeGoal().presetFears,
      this.state().fears,
      this.state().dismissedPresetFearIds,
    ),
  );

  readonly unresolvedConstraints = computed(() =>
    this.mergedFears().filter((f) => f.bucket === 'constraint' && !f.resolved),
  );

  readonly activeContingencies = computed(() =>
    this.mergedFears().filter((f) => f.bucket === 'contingency'),
  );

  readonly parkedFears = computed(() =>
    this.mergedFears().filter((f) => f.bucket === 'parked'),
  );

  readonly isRepeatMode = computed(
    () => this.state().runsCompleted > 0 || this.state().previewRepeatMode,
  );

  readonly displayRunNumber = computed(() => {
    const s = this.state();
    return s.runsCompleted > 0 ? s.runsCompleted + 1 : s.previewRepeatMode ? 2 : 1;
  });

  readonly gateStatuses = computed(() => {
    const goal = this.activeGoal();
    const completed = new Set(this.state().completedStepIds);
    return goal.gates.map((gate) => {
      const linked = goal.steps.filter((s) => s.gateId === gate.id);
      const done =
        linked.length > 0 ? linked.every((s) => completed.has(s.id)) : completed.size > 0;
      return { ...gate, done, linkedStepIds: linked.map((s) => s.id) };
    });
  });

  readonly allGatesReady = computed(
    () =>
      this.gateStatuses().length > 0 &&
      this.gateStatuses().every((g) => g.done) &&
      this.unresolvedConstraints().length === 0,
  );

  readonly readyGateCount = computed(
    () => this.gateStatuses().filter((g) => g.done).length,
  );

  readonly effectivePosture = computed<MentorPosture>(() => {
    const current = this.mentorPosture();
    if (this.allGatesReady() && current === 'steady') return 'nod';
    return current;
  });

  readonly mentorGlanceLine = computed<string>(() => {
    const override = this.mentorOverrideCue();
    if (override) return override;
    const posture = this.effectivePosture();
    const domainGlance = this.activeGoal().postureGlances?.[posture];
    if (domainGlance) return domainGlance;
    const fallbacks: Record<MentorPosture, string> = {
      steady: 'One step at a time.',
      lean_in: 'Take it piece by piece.',
      listening: 'Parked. Back to the path.',
      nod: 'Ready enough. Go.',
      reflect: 'Keep what worked.',
    };
    return fallbacks[posture];
  });

  private persistState(next: GoalState): void {
    this.state.set(next);
    saveGoalState(this.activeGoal().id, next);
  }

  flashMentor(posture: MentorPosture, cue?: string, ms = 4200): void {
    if (this.cueTimer) {
      clearTimeout(this.cueTimer);
      this.cueTimer = null;
    }
    this.mentorPosture.set(posture);
    this.mentorOverrideCue.set(cue ?? null);
    if (posture !== 'steady' && posture !== 'nod') {
      this.cueTimer = setTimeout(() => {
        this.mentorPosture.set(this.allGatesReady() ? 'nod' : 'steady');
        this.mentorOverrideCue.set(null);
      }, ms);
    } else if (cue) {
      this.cueTimer = setTimeout(() => {
        this.mentorOverrideCue.set(null);
      }, ms);
    }
  }

  selectGoal(goalId: string): void {
    if (goalId === this.activeGoalId()) return;
    this.activeGoalId.set(goalId);
    saveActiveGoalId(goalId);
    this.state.set(loadGoalState(goalId));
    this.mentorOverrideCue.set(null);
    this.mentorPosture.set(this.allGatesReady() ? 'nod' : 'steady');
  }

  toggleStep(stepId: string, mentorCue: string): void {
    const s = this.state();
    const exists = s.completedStepIds.includes(stepId);
    const nextIds = exists
      ? s.completedStepIds.filter((id) => id !== stepId)
      : [...s.completedStepIds, stepId];
    this.persistState({ ...s, completedStepIds: nextIds });
    if (this.allGatesReady()) {
      this.flashMentor('nod', this.activeGoal().postureGlances?.nod ?? 'You’re ready. Stop researching.', 5500);
    } else if (!exists) {
      this.flashMentor('nod', mentorCue, 3000);
    } else {
      this.flashMentor('steady');
    }
  }

  toggleRung(rungId: string): void {
    const s = this.state();
    const exists = s.completedRungIds.includes(rungId);
    const next = exists
      ? s.completedRungIds.filter((id) => id !== rungId)
      : [...s.completedRungIds, rungId];
    this.persistState({ ...s, completedRungIds: next });
    if (!exists) {
      this.flashMentor('lean_in', 'Steady. Next little rung.', 2800);
    }
  }

  acceptDefault(stepId: string): void {
    const s = this.state();
    const nextAccepted = s.acceptedDefaultStepIds.includes(stepId)
      ? s.acceptedDefaultStepIds
      : [...s.acceptedDefaultStepIds, stepId];
    const nextAlts = { ...s.selectedAlternatives };
    delete nextAlts[stepId];
    this.persistState({
      ...s,
      acceptedDefaultStepIds: nextAccepted,
      selectedAlternatives: nextAlts,
    });
    this.flashMentor('nod', 'Good default. Move on.', 2600);
  }

  selectAlternative(stepId: string, altId: string): void {
    const s = this.state();
    const nextAccepted = s.acceptedDefaultStepIds.includes(stepId)
      ? s.acceptedDefaultStepIds
      : [...s.acceptedDefaultStepIds, stepId];
    this.persistState({
      ...s,
      acceptedDefaultStepIds: nextAccepted,
      selectedAlternatives: { ...s.selectedAlternatives, [stepId]: altId },
    });
    this.flashMentor('steady', 'Swapped cleanly.', 2400);
  }

  addFear(text: string): void {
    const clean = text.trim();
    if (!clean) return;
    const classified = classifyCustomFear(clean);
    const item: FearItem = {
      id: `fear-${Date.now()}`,
      text: clean,
      bucket: classified.bucket,
      response: classified.response,
      promotedAction: classified.promotedAction,
      resolved: false,
      isPreset: false,
    };
    const s = this.state();
    this.persistState({ ...s, fears: [item, ...s.fears] });
    this.flashMentor('listening', FEAR_BUCKET_META[classified.bucket].mentorCue, 4000);
  }

  updateFearBucket(fearId: string, bucket: FearBucket): void {
    const current = this.mergedFears().find((f) => f.id === fearId);
    if (!current) return;
    const updated: FearItem = { ...current, bucket };
    const s = this.state();
    const rest = s.fears.filter((f) => f.id !== fearId);
    this.persistState({ ...s, fears: [updated, ...rest] });
    this.flashMentor('listening', FEAR_BUCKET_META[bucket].mentorCue, 3000);
  }

  toggleFearResolved(fearId: string): void {
    const current = this.mergedFears().find((f) => f.id === fearId);
    if (!current) return;
    const updated: FearItem = { ...current, resolved: !current.resolved };
    const s = this.state();
    const rest = s.fears.filter((f) => f.id !== fearId);
    this.persistState({ ...s, fears: [updated, ...rest] });
    if (this.allGatesReady()) {
      this.flashMentor('nod', 'Clear. Good to go.', 4000);
    } else if (updated.resolved) {
      this.flashMentor('nod', 'Handled. Eyes up.', 2800);
    }
  }

  removeFear(fearId: string): void {
    const current = this.mergedFears().find((f) => f.id === fearId);
    if (!current) return;
    const s = this.state();
    if (current.isPreset) {
      this.persistState({
        ...s,
        dismissedPresetFearIds: [...s.dismissedPresetFearIds, fearId],
        fears: s.fears.filter((f) => f.id !== fearId),
      });
    } else {
      this.persistState({ ...s, fears: s.fears.filter((f) => f.id !== fearId) });
    }
  }

  updateDebriefDraft(promptId: string, value: string): void {
    const s = this.state();
    this.persistState({
      ...s,
      debriefDraft: { ...s.debriefDraft, [promptId]: value },
    });
  }

  completeRun(): void {
    const s = this.state();
    const runNumber = s.runsCompleted + 1;
    const entry: CompletedRun = {
      runNumber,
      completedAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      notes: { ...s.debriefDraft },
    };
    this.persistState({
      ...createEmptyGoalState(),
      fears: s.fears,
      dismissedPresetFearIds: s.dismissedPresetFearIds,
      runsCompleted: runNumber,
      runLog: [entry, ...s.runLog],
      previewRepeatMode: false,
    });
    this.flashMentor('reflect', `Run #${runNumber} logged. Training wheels faded.`, 5000);
  }

  togglePreviewRepeatMode(): void {
    const s = this.state();
    const next = !s.previewRepeatMode;
    this.persistState({ ...s, previewRepeatMode: next });
    this.flashMentor(
      next ? 'reflect' : 'steady',
      next ? 'Familiar steps tucked away.' : 'Full first-time view restored.',
      3400,
    );
  }

  resetGoalProgress(): void {
    this.persistState(createEmptyGoalState());
    this.flashMentor('steady', 'Fresh slate. Take your time.', 3000);
  }

  createCustomGoal(input: {
    title: string;
    domainLabel: string;
    commitmentWindow: string;
    outcomeLine: string;
    rawSteps: string;
    firstFear?: string;
  }): void {
    const id = `custom-${Date.now()}`;
    const lines = input.rawSteps
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const stepLines =
      lines.length > 0
        ? lines
        : ['Pick the smallest safe version', 'Do a 5-minute rehearsal', 'Execute calmly'];

    const gates = stepLines.slice(0, 4).map((line, i) => ({
      id: `${id}-g${i}`,
      label: line.split(' ').slice(0, 2).join(' '),
      shortRule: line,
    }));

    const steps = stepLines.map((line, i) => ({
      id: `${id}-s${i}`,
      phase: (i === 0 ? 'before' : i === 1 && stepLines.length > 2 ? 'dry_run' : 'execute') as
        | 'before'
        | 'dry_run'
        | 'execute',
      title: line,
      summary: 'Break it down only as far as you need to feel calm moving forward.',
      gateId: i < gates.length ? gates[i].id : undefined,
      mentorCue: i === 0 ? 'Start with the smallest version.' : 'Keep it simple.',
      fadesOnRepeat: i === 0,
      defaultChoice: {
        label: `Simplest working version of "${line}"`,
        detail: 'Use what you already have on hand before buying or researching more.',
        goodEnoughReason: 'Progress teaches faster than another hour of planning.',
      },
      proRungs: [
        {
          id: `${id}-s${i}-r1`,
          action: `Write the exact 2-minute first physical move for "${line}".`,
          why: 'Removes ambiguity so you can start without friction.',
        },
        {
          id: `${id}-s${i}-r2`,
          action: 'Set a firm timebox and stop when it is good enough.',
          why: 'Prevents perfectionism from eating your momentum.',
        },
      ],
    }));

    const presetFears = input.firstFear?.trim()
      ? [
          {
            id: `${id}-pf1`,
            text: input.firstFear.trim(),
            ...classifyCustomFear(input.firstFear.trim()),
          },
        ]
      : [
          {
            id: `${id}-pf1`,
            text: 'What if I don’t know enough to start yet?',
            bucket: 'parked' as const,
            response: 'You know enough for a small, safe Run #1. Experience fills the rest.',
          },
        ];

    const blueprint: GoalBlueprint = {
      id,
      title: input.title.trim(),
      subtitle: input.outcomeLine.trim() || 'A calm, stepped plan you own from start to finish.',
      domainLabel: input.domainLabel.trim() || 'Personal Goal',
      commitmentWindow: input.commitmentWindow.trim() || '1 session',
      outcomeLine: input.outcomeLine.trim() || 'Finished calmly and learned what to tweak next time.',
      icon: 'compass',
      gates,
      steps,
      presetFears,
      debriefPrompts: [
        { id: 'tense', question: 'What felt most uncertain?', placeholder: 'Note one friction point…' },
        { id: 'easy', question: 'What felt easier than expected?', placeholder: 'Keep what worked…' },
        { id: 'tweak', question: 'One tweak for Run #2?', placeholder: 'Keep it tiny…' },
      ],
    };

    const nextGoals = [...this.customGoals(), blueprint];
    this.customGoals.set(nextGoals);
    saveCustomGoals(nextGoals);
    this.selectGoal(id);
    this.flashMentor('steady', 'New trail laid. Start at step one.', 3800);
  }
}
