import { Component, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface NewGoalPayload {
  title: string;
  domainLabel: string;
  commitmentWindow: string;
  outcomeLine: string;
  rawSteps: string;
  firstFear?: string;
}

@Component({
  selector: 'app-new-goal-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-end justify-center bg-ink-strong/35 backdrop-blur-[3px] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-goal-title"
      (click)="close.emit()"
    >
      <div
        class="animate-panel-fade w-full max-w-[520px] max-h-[88vh] overflow-y-auto rounded-t-2xl border border-ink-strong/12 bg-surface p-5 shadow-[var(--shadow-paper-md)] sm:rounded-2xl sm:p-6"
        (click)="$event.stopPropagation()"
      >
        <div class="mb-4 flex items-start justify-between gap-3">
          <div class="space-y-1">
            <h2 id="new-goal-title" class="font-serif text-xl font-medium text-ink-strong">
              Draft a new goal blueprint
            </h2>
            <p class="text-[0.83rem] text-ink-soft">
              Keep it small — a first outing, a phone call, a repair. Stored locally in your browser.
            </p>
          </div>
          <button
            type="button"
            class="rounded-lg px-2 py-1 text-sm text-ink-faint hover:bg-surface-muted hover:text-ink-strong"
            aria-label="Close modal"
            (click)="close.emit()"
          >
            ✕
          </button>
        </div>

        <form class="space-y-3.5" (ngSubmit)="submit()">
          <div class="space-y-1">
            <label class="block text-[0.8rem] font-medium text-ink-strong" for="ng-title">
              Goal title
            </label>
            <input
              id="ng-title"
              name="title"
              [(ngModel)]="title"
              required
              placeholder="e.g., First solo overnight in a tent"
              class="w-full rounded-lg border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.88rem] text-ink-strong"
            />
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div class="space-y-1">
              <label class="block text-[0.8rem] font-medium text-ink-strong" for="ng-domain">
                Area
              </label>
              <input
                id="ng-domain"
                name="domain"
                [(ngModel)]="domainLabel"
                placeholder="e.g., Outdoors, Home, Social"
                class="w-full rounded-lg border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.88rem] text-ink-strong"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[0.8rem] font-medium text-ink-strong" for="ng-window">
                Time window
              </label>
              <input
                id="ng-window"
                name="window"
                [(ngModel)]="commitmentWindow"
                placeholder="e.g., 1 Saturday morning"
                class="w-full rounded-lg border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.88rem] text-ink-strong"
              />
            </div>
          </div>

          <div class="space-y-1">
            <label class="block text-[0.8rem] font-medium text-ink-strong" for="ng-outcome">
              What “good enough” looks like
            </label>
            <input
              id="ng-outcome"
              name="outcome"
              [(ngModel)]="outcomeLine"
              placeholder="e.g., Back safe and already excited to do it again"
              class="w-full rounded-lg border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.88rem] text-ink-strong"
            />
          </div>

          <div class="space-y-1">
            <label class="block text-[0.8rem] font-medium text-ink-strong" for="ng-steps">
              3–5 simple steps (one per line)
            </label>
            <textarea
              id="ng-steps"
              name="steps"
              [(ngModel)]="rawSteps"
              rows="3"
              placeholder="Pick an easy spot near home&#10;Test the gear in the living room&#10;Go for just one short round"
              class="w-full resize-y rounded-lg border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.86rem] leading-snug text-ink-strong"
            ></textarea>
          </div>

          <div class="space-y-1">
            <label class="block text-[0.8rem] font-medium text-ink-strong" for="ng-fear">
              First worry popping up (optional)
            </label>
            <input
              id="ng-fear"
              name="fear"
              [(ngModel)]="firstFear"
              placeholder="e.g., What if it gets colder than expected?"
              class="w-full rounded-lg border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.88rem] text-ink-strong"
            />
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-full border border-ink-strong/15 bg-surface px-4 py-2 text-[0.82rem] font-medium text-ink-soft hover:text-ink-strong"
              (click)="close.emit()"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="!title.trim()"
              class="rounded-full border border-moss bg-moss px-4 py-2 text-[0.82rem] font-medium text-surface transition hover:bg-moss-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              Create blueprint
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class NewGoalModalComponent {
  readonly close = output<void>();
  readonly create = output<NewGoalPayload>();

  title = '';
  domainLabel = '';
  commitmentWindow = '';
  outcomeLine = '';
  rawSteps = '';
  firstFear = '';

  submit(): void {
    if (!this.title.trim()) return;
    this.create.emit({
      title: this.title,
      domainLabel: this.domainLabel,
      commitmentWindow: this.commitmentWindow,
      outcomeLine: this.outcomeLine,
      rawSteps: this.rawSteps,
      firstFear: this.firstFear,
    });
  }
}
