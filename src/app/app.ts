import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FearParkingLotComponent } from './components/fear-parking-lot.component';
import { MentorGlanceComponent } from './components/mentor-glance.component';
import { NewGoalModalComponent, type NewGoalPayload } from './components/new-goal-modal.component';
import { StepCardComponent } from './components/step-card.component';
import type { GoalStep, ReadinessGate } from './models/blueprint';
import { GoalStoreService } from './services/goal-store.service';

interface GateDrawerItem extends ReadinessGate {
  indexLabel: string;
  done: boolean;
  steps: GoalStep[];
  doneStepCount: number;
  allFadeOnRepeat: boolean;
}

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

  /** Zoomed-out default: all drawers closed so the entire goal fits on one screen */
  readonly openDrawerIds = signal<Set<string>>(new Set());
  readonly safetyDrawerOpen = signal(false);

  readonly gateDrawers = computed<GateDrawerItem[]>(() => {
    const goal = this.store.activeGoal();
    const completed = new Set(this.store.state().completedStepIds);
    return goal.gates.map((gate, i) => {
      const steps = goal.steps.filter((s) => s.gateId === gate.id);
      const doneStepCount = steps.filter((s) => completed.has(s.id)).length;
      const done = steps.length > 0 ? doneStepCount === steps.length : completed.size > 0;
      const allFadeOnRepeat = steps.length > 0 && steps.every((s) => !!s.fadesOnRepeat);
      return {
        ...gate,
        indexLabel: String(i + 1).padStart(2, '0'),
        done,
        steps,
        doneStepCount,
        allFadeOnRepeat,
      };
    });
  });

  /** Steps that aren't tied to a pre-trip gate (dry runs & execution steps) */
  readonly followThroughSteps = computed<GoalStep[]>(() => {
    const gateIds = new Set(this.store.activeGoal().gates.map((g) => g.id));
    return this.store.activeGoal().steps.filter((s) => !s.gateId || !gateIds.has(s.gateId));
  });

  readonly followThroughDoneCount = computed(() => {
    const completed = new Set(this.store.state().completedStepIds);
    return this.followThroughSteps().filter((s) => completed.has(s.id)).length;
  });

  readonly followThroughIndexLabel = computed(() =>
    String(this.store.activeGoal().gates.length + 1).padStart(2, '0'),
  );

  readonly debriefIndexLabel = computed(() =>
    String(
      this.store.activeGoal().gates.length + (this.followThroughSteps().length > 0 ? 2 : 1),
    ).padStart(2, '0'),
  );

  readonly totalBigPictureCount = computed(
    () =>
      this.store.activeGoal().gates.length +
      (this.followThroughSteps().length > 0 ? 1 : 0) +
      1,
  );

  readonly allDrawersExpanded = computed(() => {
    const open = this.openDrawerIds();
    const expected = [
      ...this.gateDrawers().map((g) => g.id),
      ...(this.followThroughSteps().length > 0 ? ['__follow_through__'] : []),
      '__debrief__',
    ];
    return expected.length > 0 && expected.every((id) => open.has(id));
  });

  readonly promotedFears = computed(() =>
    this.store
      .mergedFears()
      .filter((f) => (f.bucket === 'constraint' || f.bucket === 'contingency') && !!f.promotedAction),
  );

  readonly openPromotedCount = computed(
    () => this.promotedFears().filter((f) => !f.resolved).length,
  );

  readonly openMobileFearCount = computed(
    () => this.store.mergedFears().filter((f) => f.bucket !== 'parked' && !f.resolved).length,
  );

  isDrawerOpen(id: string): boolean {
    return this.openDrawerIds().has(id);
  }

  toggleDrawer(id: string): void {
    const next = new Set(this.openDrawerIds());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      if (id === '__debrief__') {
        this.store.flashMentor('reflect', 'Keep what worked. Drop the rest.', 3600);
      }
    }
    this.openDrawerIds.set(next);
  }

  toggleAllDrawers(): void {
    if (this.allDrawersExpanded()) {
      this.openDrawerIds.set(new Set());
      this.store.flashMentor('steady', 'Zoomed out. See the whole map.', 2800);
    } else {
      const ids = [
        ...this.gateDrawers().map((g) => g.id),
        ...(this.followThroughSteps().length > 0 ? ['__follow_through__'] : []),
        '__debrief__',
      ];
      this.openDrawerIds.set(new Set(ids));
    }
  }

  selectGoal(goalId: string): void {
    this.store.selectGoal(goalId);
    // Reset back to calm zoomed-out bird's-eye overview when switching goals
    this.openDrawerIds.set(new Set());
    this.safetyDrawerOpen.set(false);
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

  onCreateGoal(payload: NewGoalPayload): void {
    this.store.createCustomGoal(payload);
    this.openDrawerIds.set(new Set());
    this.safetyDrawerOpen.set(false);
    this.newGoalOpen.set(false);
  }

  shortGoalLabel(title: string): string {
    if (title.length <= 22) return title;
    return title.split(' ').slice(0, 3).join(' ');
  }

  debriefValue(promptId: string): string {
    return this.store.state().debriefDraft[promptId] ?? '';
  }

  onDebriefInput(promptId: string, value: string): void {
    this.store.updateDebriefDraft(promptId, value);
    this.store.flashMentor('reflect', 'Keep what worked. Drop the rest.', 3200);
  }
}
