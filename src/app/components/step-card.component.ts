import { Component, computed, input, output, signal } from '@angular/core';
import type { GoalStep } from '../models/blueprint';

@Component({
  selector: 'app-step-card',
  standalone: true,
  template: `
    <article
      class="rounded-xl border transition-all duration-200"
      [class]="cardClasses()"
      [attr.id]="'step-' + step().id"
    >
      <!-- Bird's-eye single row (default closed inside a gate drawer) -->
      <div class="flex items-start gap-2.5">
        <button
          type="button"
          class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-150"
          [class]="checkClasses()"
          [attr.aria-label]="(completed() ? 'Unmark ' : 'Complete ') + step().title"
          [attr.aria-pressed]="completed()"
          (click)="toggleStep.emit()"
        >
          @if (completed()) {
            <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3.5 8.5 6.5 11.5 12.5 5" />
            </svg>
          }
        </button>

        <button
          type="button"
          class="flex min-w-0 flex-1 items-start justify-between gap-2 text-left"
          [attr.aria-expanded]="expanded()"
          (click)="toggleExpand()"
        >
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h4
                class="text-[0.92rem] font-medium leading-snug tracking-[-0.01em]"
                [class.text-ink-soft]="completed()"
                [class.line-through]="completed() && !expanded()"
                [class.text-ink-strong]="!completed()"
              >
                {{ step().title }}
              </h4>
              @if (faded() && !expanded()) {
                <span class="font-mono text-[10px] uppercase tracking-[0.04em] text-moss">
                  Familiar
                </span>
              }
            </div>

            <!-- Compact bird's-eye preview of the chosen default -->
            @if (!expanded()) {
              <p class="truncate text-[0.77rem] text-ink-soft">
                {{ activeAlternative()?.label ?? step().defaultChoice.label }}
              </p>
            }
          </div>

          <div class="flex shrink-0 items-center gap-1.5 pt-0.5">
            <span class="hidden font-mono text-[10px] text-ink-faint sm:inline">
              {{ doneRungCount() }}/{{ step().proRungs.length }}
            </span>
            <svg
              viewBox="0 0 16 16"
              class="h-4 w-4 text-ink-faint transition-transform duration-200"
              [class.rotate-90]="expanded()"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </div>
        </button>
      </div>

      <!-- Expanded step details (summary + default decision + zoomable ELI5 rungs) -->
      @if (expanded()) {
        <div class="animate-panel-fade mt-3 space-y-3 border-t border-ink-strong/8 pt-3 sm:ml-7">
          <p class="text-[0.86rem] leading-relaxed text-ink-soft">{{ step().summary }}</p>

          <!-- Default-first decision box (kills decision paralysis) -->
          <div class="rounded-lg border border-ink-strong/10 bg-surface-muted/85 px-3 py-2.5 space-y-2">
            <div class="flex flex-wrap items-start justify-between gap-2.5">
              <div class="min-w-[170px] flex-1 space-y-0.5">
                <div class="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                  {{ activeAlternative() ? 'Your chosen swap' : 'Default · decided for you' }}
                </div>
                <div class="text-[0.86rem] font-medium text-ink-strong">
                  {{ activeAlternative()?.label ?? step().defaultChoice.label }}
                </div>
                <div class="text-[0.79rem] leading-snug text-ink-soft">
                  {{ activeAlternative()?.detail ?? step().defaultChoice.detail }}
                </div>
                @if (!activeAlternative()) {
                  <div class="pt-0.5 text-[0.74rem] italic text-moss-ink">
                    Why enough: {{ step().defaultChoice.goodEnoughReason }}
                  </div>
                }
              </div>

              <div class="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  class="rounded-full border px-2.5 py-1 text-[0.74rem] font-medium transition"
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
                    class="rounded-full border border-ink-strong/14 bg-surface px-2.5 py-1 text-[0.74rem] font-medium text-ink-soft transition hover:border-ink-strong/25 hover:text-ink-strong"
                    (click)="showAlts.set(!showAlts())"
                  >
                    {{ showAlts() ? 'Hide' : 'Swap' }}
                  </button>
                }
              </div>
            </div>

            @if (showAlts() && step().alternatives?.length) {
              <div class="animate-panel-fade grid gap-1.5 border-t border-dashed border-ink-strong/15 pt-2">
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
                    <div class="text-[0.81rem] font-medium text-ink-strong">{{ alt.label }}</div>
                    <div class="text-[0.74rem] text-ink-soft">{{ alt.detail }}</div>
                  </button>
                }
              </div>
            }
          </div>

          <!-- ELI5 -> Pro zoomable drawer trigger -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[0.8rem] font-medium text-cedar-ink transition hover:bg-cedar-soft"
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
              <span>{{ showRungs() ? 'Hide fine-grained steps' : 'Wait, how? (ELI5 steps)' }}</span>
            </button>

            <span class="font-mono text-[10px] text-ink-faint">
              {{ doneRungCount() }}/{{ step().proRungs.length }} micro-steps
            </span>
          </div>

          @if (showRungs()) {
            <div class="animate-panel-fade rounded-lg border border-ink-strong/10 bg-[#fdfbf6] px-3 py-2.5 space-y-2">
              <div class="font-mono text-[10px] uppercase tracking-[0.06em] text-ochre">
                Explain like I’m five · execute like a pro
              </div>
              <ul class="divide-y divide-ink-strong/6">
                @for (rung of step().proRungs; track rung.id) {
                  <li class="flex items-start gap-2.5 py-2 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      class="mt-0.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[5px] border transition"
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
                    <div class="min-w-0 space-y-0.5">
                      <p
                        class="text-[0.83rem] leading-snug"
                        [class.line-through]="isRungDone(rung.id)"
                        [class.text-ink-faint]="isRungDone(rung.id)"
                        [class.text-ink-strong]="!isRungDone(rung.id)"
                      >
                        {{ rung.action }}
                      </p>
                      <p class="text-[0.74rem] leading-snug text-ink-soft">{{ rung.why }}</p>
                    </div>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      }
    </article>
  `,
})
export class StepCardComponent {
  readonly step = input.required<GoalStep>();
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

  readonly expanded = signal(false);
  readonly showAlts = signal(false);
  readonly showRungs = signal(false);

  readonly cardClasses = computed(() => {
    if (this.completed() && !this.expanded()) {
      return 'px-3 py-2.5 border-moss-border/80 bg-moss-soft/35';
    }
    if (this.expanded()) {
      return 'p-3 border-ink-strong/18 bg-surface shadow-[var(--shadow-paper-xs)]';
    }
    return 'px-3 py-2.5 border-ink-strong/10 bg-[#fdfbf6] hover:border-ink-strong/20';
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

  toggleExpand(): void {
    const next = !this.expanded();
    this.expanded.set(next);
    if (next) this.zoomOpened.emit();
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
