import { Injectable, computed, signal } from '@angular/core';
import { BUILTIN_GOALS } from '../data/goals';
import type {
  CompletedRun,
  FearBucket,
  FearItem,
  GoalBlueprint,
  GoalState,
} from '../models/blueprint';
import { classifyCustomFear, mergeFears } from '../utils/fearSorter';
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

  readonly readyGateCount = computed(() => this.gateStatuses().filter((g) => g.done).length);

  private persistState(next: GoalState): void {
    this.state.set(next);
    saveGoalState(this.activeGoal().id, next);
  }

  selectGoal(goalId: string): void {
    if (goalId === this.activeGoalId()) return;
    this.activeGoalId.set(goalId);
    saveActiveGoalId(goalId);
    this.state.set(loadGoalState(goalId));
  }

  toggleStep(stepId: string): void {
    const s = this.state();
    const exists = s.completedStepIds.includes(stepId);
    const nextIds = exists
      ? s.completedStepIds.filter((id) => id !== stepId)
      : [...s.completedStepIds, stepId];
    this.persistState({ ...s, completedStepIds: nextIds });
  }

  toggleRung(rungId: string): void {
    const s = this.state();
    const exists = s.completedRungIds.includes(rungId);
    const next = exists
      ? s.completedRungIds.filter((id) => id !== rungId)
      : [...s.completedRungIds, rungId];
    this.persistState({ ...s, completedRungIds: next });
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
  }

  updateFearBucket(fearId: string, bucket: FearBucket): void {
    const current = this.mergedFears().find((f) => f.id === fearId);
    if (!current) return;
    const updated: FearItem = { ...current, bucket };
    const s = this.state();
    const rest = s.fears.filter((f) => f.id !== fearId);
    this.persistState({ ...s, fears: [updated, ...rest] });
  }

  toggleFearResolved(fearId: string): void {
    const current = this.mergedFears().find((f) => f.id === fearId);
    if (!current) return;
    const updated: FearItem = { ...current, resolved: !current.resolved };
    const s = this.state();
    const rest = s.fears.filter((f) => f.id !== fearId);
    this.persistState({ ...s, fears: [updated, ...rest] });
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
  }

  togglePreviewRepeatMode(): void {
    const s = this.state();
    this.persistState({ ...s, previewRepeatMode: !s.previewRepeatMode });
  }

  resetGoalProgress(): void {
    this.persistState(createEmptyGoalState());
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
      summary: 'Break it down only as far as you need.',
      gateId: i < gates.length ? gates[i].id : undefined,
      fadesOnRepeat: i === 0,
      defaultChoice: {
        label: `Simplest version of "${line}"`,
        detail: 'Use what you already have before researching more.',
        goodEnoughReason: 'Progress teaches faster than planning.',
      },
      proRungs: [
        {
          id: `${id}-s${i}-r1`,
          action: `Start with the first 2-minute physical step for "${line}".`,
          why: 'Removes friction so you can move.',
        },
        {
          id: `${id}-s${i}-r2`,
          action: 'Set a short timebox and stop when it is good enough.',
          why: 'Keeps momentum moving.',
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
            response: 'You know enough for a small, safe Run #1.',
          },
        ];

    const blueprint: GoalBlueprint = {
      id,
      title: input.title.trim(),
      subtitle: input.outcomeLine.trim() || '',
      domainLabel: input.domainLabel.trim() || 'Goal',
      commitmentWindow: input.commitmentWindow.trim() || '1 session',
      outcomeLine: input.outcomeLine.trim() || 'Done calmly.',
      icon: 'compass',
      gates,
      steps,
      presetFears,
      debriefPrompts: [
        { id: 'tense', question: 'What felt uncertain?', placeholder: 'One friction point…' },
        { id: 'easy', question: 'What felt easier?', placeholder: 'Keep what worked…' },
        { id: 'tweak', question: 'One tweak next time?', placeholder: 'Keep it tiny…' },
      ],
    };

    const nextGoals = [...this.customGoals(), blueprint];
    this.customGoals.set(nextGoals);
    saveCustomGoals(nextGoals);
    this.selectGoal(id);
  }
}
