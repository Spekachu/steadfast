import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FearParkingLotComponent } from './components/fear-parking-lot.component';
import { MentorGlanceComponent } from './components/mentor-glance.component';
import { NewGoalModalComponent, type NewGoalPayload } from './components/new-goal-modal.component';
import { StepCardComponent } from './components/step-card.component';
import type { GoalPhase, GoalStep } from './models/blueprint';
import { GoalStoreService } from './services/goal-store.service';

interface PhaseGroup {
  phase: GoalPhase;
  index: string;
  title: string;
  caption: string;
  steps: GoalStep[];
}

const PHASE_META: { phase: GoalPhase; index: string; title: string; caption: string }[] = [
  { phase: 'before', index: '01', title: 'Before you go', caption: 'Calm defaults, zero rabbit holes' },
  { phase: 'dry_run', index: '02', title: 'Zero-stakes rehearsal', caption: 'Practice when failing costs nothing' },
  { phase: 'execute', index: '03', title: 'Run the outing', caption: 'Simple rhythm, stop on a good note' },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    FormsModule,
    MentorGlanceComponent,
    StepCardComponent,
    FearParkingLotComponent,
    NewGoalModalComponent,
  ],
  templateUrl: './app.html',
})
export class App {
  readonly store = inject(GoalStoreService);

  readonly mobileFearOpen = signal(false);
  readonly newGoalOpen = signal(false);

  readonly phases = computed<PhaseGroup[]>(() => {
    const allSteps = this.store.activeGoal().steps;
    return PHASE_META.map((meta) => ({
      ...meta,
      steps: allSteps.filter((s) => s.phase === meta.phase),
    })).filter((g) => g.steps.length > 0);
  });

  readonly promotedFears = computed(() =>
    this.store
      .mergedFears()
      .filter((f) => (f.bucket === 'constraint' || f.bucket === 'contingency') && !!f.promotedAction),
  );

  readonly openMobileFearCount = computed(
    () =>
      this.store
        .mergedFears()
        .filter((f) => f.bucket !== 'parked' && !f.resolved).length,
  );

  gateLabelFor(gateId?: string): string | undefined {
    if (!gateId) return undefined;
    return this.store.activeGoal().gates.find((g) => g.id === gateId)?.label;
  }

  isStepDone(stepId: string): boolean {
    return this.store.state().completedStepIds.includes(stepId);
  }

  isDefaultAccepted(stepId: string): boolean {
    return this.store.state().acceptedDefaultStepIds.includes(stepId);
  }

  selectedAlt(stepId: string): string | undefined {
    return this.store.state().selectedAlternatives[stepId];
  }

  scrollToGate(linkedStepIds: string[]): void {
    const first = linkedStepIds[0];
    if (!first) return;
    const el = document.getElementById(`step-${first}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  onCreateGoal(payload: NewGoalPayload): void {
    this.store.createCustomGoal(payload);
    this.newGoalOpen.set(false);
  }

  shortGoalLabel(title: string): string {
    if (title.length <= 24) return title;
    const words = title.split(' ');
    return words.slice(0, 3).join(' ');
  }

  debriefValue(promptId: string): string {
    return this.store.state().debriefDraft[promptId] ?? '';
  }

  onDebriefInput(promptId: string, value: string): void {
    this.store.updateDebriefDraft(promptId, value);
    this.store.flashMentor('reflect', 'Keep what worked. Drop the rest.', 3200);
  }
}
