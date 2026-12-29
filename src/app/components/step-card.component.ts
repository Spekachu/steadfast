import { Component, computed, input, output, signal } from '@angular/core';
import type { GoalStep } from '../models/blueprint';

@Component({
  selector: 'app-step-card',
  standalone: true,
  template: `
    <article
      class="rounded-2xl border transition-all duration-200"
      [class]="cardClasses()"
      [attr.id]="'step-' + step().id"
    >
      <!-- Header row -->
      <div class="flex items-start gap-3">
        <button
          type="button"
          class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-150"
          [class]="checkClasses()"
          [attr.aria-label]="(completed() ? 'Unmark ' : 'Complete ') + step().title"
          [attr.aria-pressed]="completed()"
          (click)="toggleStep.emit()"
        >
          @if (completed()) {
            <svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3.5 8.5 6.5 11.5 12.5 5" />
            </svg>
          }
        </button>

        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h3
              class="text-[1rem] font-semibold tracking-[-0.01em]"
              [class.text-ink-soft]="completed()"
              [class.line-through]="completed() && isCollapsedFaded()"
              [class.text-ink-strong]="!completed()"
            >
              {{ step().title }}
            </h3>
            @if (gateLabel()) {
              <span
                class="rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.05em]"
                [class]="
                  completed()
                    ? 'border-moss-border bg-moss-soft text-moss-ink'
                    : 'border-ink-strong/10 bg-surface-muted text-ink-soft'
                "
              >
                {{ gateLabel() }}
              </span>
            }
            @if (isCollapsedFaded()) {
              <span class="font-mono text-[10px] uppercase tracking-[0.04em] text-moss">
                You own this
              </span>
            }
          </div>

          @if (!isCollapsedFaded()) {
            <p class="text-[0.9rem] leading-relaxed text-ink-soft">{{ step().summary }}</p>
          }
        </div>

        @if (faded() && !completed()) {
          <button
            type="button"
            class="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-ink-faint transition hover:bg-surface-muted hover:text-ink-strong"
            (click)="forceExpanded.set(!forceExpanded())"
          >
            {{ forceExpanded() ? 'Tuck' : 'Expand' }}
          </button>
        }
      </div>

      @if (!isCollapsedFaded()) {
        <!-- Default-first decision box (kills decision paralysis) -->
        <div class="sm:ml-9 rounded-xl border border-ink-strong/10 bg-surface-muted px-3.5 py-3 space-y-2.5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-[180px] flex-1 space-y-0.5">
              <div class="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                {{ activeAlternative() ? 'Your chosen swap' : 'Default · decided for you' }}
              </div>
              <div class="text-[0.9rem] font-medium text-ink-strong">
                {{ activeAlternative()?.label ?? step().defaultChoice.label }}
              </div>
              <div class="text-[0.81rem] leading-snug text-ink-soft">
                {{ activeAlternative()?.detail ?? step().defaultChoice.detail }}
              </div>
              @if (!activeAlternative()) {
                <div class="pt-0.5 text-[0.76rem] italic text-moss-ink">
                  Why enough: {{ step().defaultChoice.goodEnoughReason }}
                </div>
              }
            </div>

            <div class="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                class="rounded-full border px-2.5 py-1 text-[0.76rem] font-medium transition"
                [class]="
                  defaultAccepted()
                    ? 'border-moss-border bg-moss-soft text-moss-ink'
                    : 'border-ink-strong/14 bg-surface text-ink hover:border-ink-strong/25 hover:bg-white'
                "
                (click)="acceptDefault.emit()"
              >
                {{ defaultAccepted() && !activeAlternative() ? 'Good enough ✓' : 'Use default' }}
              </button>
              @if (step().alternatives?.length) {
                <button
                  type="button"
                  class="rounded-full border border-ink-strong/14 bg-surface px-2.5 py-1 text-[0.76rem] font-medium text-ink-soft transition hover:border-ink-strong/25 hover:text-ink-strong"
                  (click)="showAlts.set(!showAlts())"
                >
                  {{ showAlts() ? 'Hide' : 'Swap' }}
                </button>
              }
            </div>
          </div>

          @if (showAlts() && step().alternatives?.length) {
            <div class="animate-panel-fade grid gap-1.5 border-t border-dashed border-ink-strong/15 pt-2.5">
              @for (alt of step().alternatives; track alt.id) {
                <button
                  type="button"
                  class="rounded-lg border px-2.5 py-2 text-left transition"
                  [class]="
                    selectedAltId() === alt.id
                      ? 'border-moss bg-moss-soft'
                      : 'border-ink-strong/10 bg-surface hover:border-moss-border'
                  "
                  (click)="chooseAlt(alt.id)"
                >
                  <div class="text-[0.83rem] font-medium text-ink-strong">{{ alt.label }}</div>
                  <div class="text-[0.76rem] text-ink-soft">{{ alt.detail }}</div>
                </button>
              }
            </div>
          }
        </div>

        <!-- ELI5 -> Pro zoomable drawer trigger -->
        <div class="sm:ml-9 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[0.82rem] font-medium text-cedar-ink transition hover:bg-cedar-soft"
            [attr.aria-expanded]="showRungs()"
            (click)="toggleRungs()"
          >
            <svg
              viewBox="0 0 16 16"
              class="h-3.5 w-3.5 transition-transform duration-200"
              [class.rotate-90]="showRungs()"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
            <span>{{ showRungs() ? 'Hide fine-grained steps' : 'Wait, how? (zoom in)' }}</span>
          </button>

          <span class="font-mono text-[11px] text-ink-faint">
            {{ doneRungCount() }}/{{ step().proRungs.length }} micro-steps
          </span>
        </div>

        @if (showRungs()) {
          <div class="animate-panel-fade sm:ml-9 rounded-xl border border-ink-strong/10 bg-[#fdfbf6] px-3.5 py-3 space-y-2.5">
            <div class="font-mono text-[10px] uppercase tracking-[0.06em] text-ochre">
              Explain like I’m five · execute like a pro
            </div>
            <ul class="divide-y divide-ink-strong/6">
              @for (rung of step().proRungs; track rung.id) {
                <li class="flex items-start gap-2.5 py-2 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    class="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition"
                    [class]="
                      isRungDone(rung.id)
                        ? 'border-moss bg-moss text-surface'
                        : 'border-ink-strong/22 bg-surface hover:border-moss'
                    "
                    [attr.aria-label]="'Mark micro-step: ' + rung.action"
                    [attr.aria-pressed]="isRungDone(rung.id)"
                    (click)="toggleRung.emit(rung.id)"
                  >
                    @if (isRungDone(rung.id)) {
                      <svg viewBox="0 0 14 14" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 7.5 5.6 10 11 4.2" />
                      </svg>
                    }
                  </button>
                  <div class="space-y-0.5">
                    <p
                      class="text-[0.86rem] leading-snug"
                      [class.line-through]="isRungDone(rung.id)"
                      [class.text-ink-faint]="isRungDone(rung.id)"
                      [class.text-ink-strong]="!isRungDone(rung.id)"
                    >
                      {{ rung.action }}
                    </p>
                    <p class="text-[0.76rem] leading-snug text-ink-soft">{{ rung.why }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
        }
      }
    </article>
  `,
})
export class StepCardComponent {
  readonly step = input.required<GoalStep>();
  readonly gateLabel = input<string | undefined>(undefined);
  readonly completed = input(false);
  readonly defaultAccepted = input(false);
  readonly selectedAltId = input<string | undefined>(undefined);
  readonly completedRungIds = input<string[]>([]);
  readonly faded = input(false);

  readonly toggleStep = output<void>();
  readonly acceptDefault = output<void>();
  readonly selectAlt = output<string>();
  readonly toggleRung = output<string>();
  readonly zoomOpened = output<void>();

  readonly showAlts = signal(false);
  readonly showRungs = signal(false);
  readonly forceExpanded = signal(false);

  readonly isCollapsedFaded = computed(() => this.faded() && !this.forceExpanded());

  readonly cardClasses = computed(() => {
    if (this.isCollapsedFaded()) {
      return 'px-4 py-3 border-ink-strong/10 bg-surface/65 shadow-[var(--shadow-paper-xs)]';
    }
    if (this.completed()) {
      return 'p-4 sm:p-[1.15rem] space-y-3 border-moss-border bg-surface/75 shadow-[var(--shadow-paper-xs)]';
    }
    return 'p-4 sm:p-[1.15rem] space-y-3 border-ink-strong/11 bg-surface shadow-[var(--shadow-paper-xs)] hover:border-ink-strong/20';
  });

  readonly checkClasses = computed(() =>
    this.completed()
      ? 'border-moss bg-moss text-surface'
      : 'border-ink-strong/25 bg-surface hover:border-moss',
  );

  readonly activeAlternative = computed(() => {
    const id = this.selectedAltId();
    if (!id) return undefined;
    return this.step().alternatives?.find((a) => a.id === id);
  });

  readonly doneRungCount = computed(() => {
    const doneSet = new Set(this.completedRungIds());
    return this.step().proRungs.filter((r) => doneSet.has(r.id)).length;
  });

  isRungDone(id: string): boolean {
    return this.completedRungIds().includes(id);
  }

  toggleRungs(): void {
    const next = !this.showRungs();
    this.showRungs.set(next);
    if (next) this.zoomOpened.emit();
  }

  chooseAlt(altId: string): void {
    this.selectAlt.emit(altId);
    this.showAlts.set(false);
  }
}
