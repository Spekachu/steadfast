import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FearBucket, FearItem } from '../models/blueprint';
import { FEAR_BUCKET_META } from '../utils/fearSorter';

@Component({
  selector: 'app-fear-parking-lot',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="flex flex-col gap-4">
      <div class="space-y-1">
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-serif text-[1.18rem] font-medium tracking-[-0.015em] text-ink-strong">
            Fear Parking Lot
          </h2>
          <span class="rounded-full bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-ink-soft">
            {{ openCount() }} open
          </span>
        </div>
        <p class="text-[0.8rem] leading-snug text-ink-soft">
          Dump unrelated worries here so they stop hijacking the step you’re on.
        </p>
      </div>

      <form class="flex flex-col gap-2" (ngSubmit)="submit()">
        <label class="sr-only" for="fear-draft-input">What fear or blocker just popped up?</label>
        <textarea
          id="fear-draft-input"
          name="fearDraft"
          [(ngModel)]="draft"
          placeholder="What worry or blocker just popped up?"
          rows="2"
          class="w-full resize-y rounded-xl border border-ink-strong/18 bg-[#fdfbf6] px-3 py-2 text-[0.84rem] leading-snug text-ink-strong placeholder:text-ink-faint focus:border-cedar"
        ></textarea>
        <div class="flex items-center justify-between gap-2">
          <span class="text-[0.72rem] text-ink-faint">Auto-sorted · editable in 1 tap</span>
          <button
            type="submit"
            [disabled]="!draft.trim()"
            class="rounded-full border border-cedar-ink bg-ink-strong px-3 py-1.5 text-[0.78rem] font-medium text-surface transition hover:bg-cedar-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            Park it
          </button>
        </div>
      </form>

      <div class="space-y-3.5">
        @for (bucket of bucketOrder; track bucket) {
          @if (itemsFor(bucket).length > 0) {
            <section class="space-y-1.5">
              <button
                type="button"
                class="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em]"
                [class]="bucketHeaderClass(bucket)"
                (click)="toggleBucket(bucket)"
              >
                <span>{{ meta[bucket].label }} ({{ itemsFor(bucket).length }})</span>
                <span class="text-[10px] opacity-75">
                  {{ bucket === 'parked' && !showParked() ? 'Show' : bucket === 'parked' ? 'Hide' : '' }}
                </span>
              </button>

              @if (bucket !== 'parked' || showParked()) {
                <div class="space-y-2">
                  @for (item of itemsFor(bucket); track item.id) {
                    <div
                      class="rounded-xl border px-3 py-2.5 space-y-1.5 transition-opacity"
                      [class]="itemCardClass(bucket, !!item.resolved)"
                    >
                      <p
                        class="text-[0.82rem] font-medium leading-snug text-ink-strong"
                        [class.line-through]="item.resolved"
                      >
                        {{ item.text }}
                      </p>
                      <p class="text-[0.75rem] leading-snug text-ink-soft">
                        {{ item.response }}
                      </p>

                      <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <select
                          class="rounded-md border border-ink-strong/16 bg-white/75 px-1.5 py-0.5 font-mono text-[10px] text-ink"
                          [attr.aria-label]="'Move fear bucket for: ' + item.text"
                          [ngModel]="item.bucket"
                          (ngModelChange)="moveBucket.emit({ id: item.id, bucket: $event })"
                        >
                          <option value="constraint">Constraint</option>
                          <option value="contingency">Backup</option>
                          <option value="parked">Parked</option>
                        </select>

                        <div class="flex items-center gap-1">
                          @if (bucket !== 'parked') {
                            <button
                              type="button"
                              class="rounded-md px-1.5 py-0.5 text-[0.72rem] font-medium text-ink-soft transition hover:bg-white/70 hover:text-ink-strong"
                              (click)="toggleResolved.emit(item.id)"
                            >
                              {{ item.resolved ? 'Reopen' : 'Handled ✓' }}
                            </button>
                          }
                          <button
                            type="button"
                            class="rounded-md px-1.5 py-0.5 text-[0.72rem] text-ink-faint transition hover:bg-white/70 hover:text-ink-strong"
                            [attr.aria-label]="'Remove fear: ' + item.text"
                            (click)="remove.emit(item.id)"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <p class="rounded-lg border border-dashed border-parked-border bg-parked-soft/60 px-2.5 py-2 text-[0.75rem] text-ink-faint">
                  Safely tucked away so they don’t slow down today.
                </p>
              }
            </section>
          }
        }
      </div>
    </div>
  `,
})
export class FearParkingLotComponent {
  readonly fears = input.required<FearItem[]>();

  readonly addFear = output<string>();
  readonly moveBucket = output<{ id: string; bucket: FearBucket }>();
  readonly toggleResolved = output<string>();
  readonly remove = output<string>();

  readonly meta = FEAR_BUCKET_META;
  readonly bucketOrder: FearBucket[] = ['constraint', 'contingency', 'parked'];
  readonly showParked = signal(false);
  draft = '';

  readonly openCount = computed(
    () => this.fears().filter((f) => f.bucket !== 'parked' && !f.resolved).length,
  );

  itemsFor(bucket: FearBucket): FearItem[] {
    return this.fears().filter((f) => f.bucket === bucket);
  }

  toggleBucket(bucket: FearBucket): void {
    if (bucket === 'parked') {
      this.showParked.set(!this.showParked());
    }
  }

  bucketHeaderClass(bucket: FearBucket): string {
    if (bucket === 'constraint') return 'text-cedar-ink';
    if (bucket === 'contingency') return 'text-ochre';
    return 'text-parked hover:text-ink-strong';
  }

  itemCardClass(bucket: FearBucket, resolved: boolean): string {
    const opacity = resolved ? 'opacity-60' : '';
    if (bucket === 'constraint') return `border-cedar-border bg-cedar-soft ${opacity}`;
    if (bucket === 'contingency') return `border-ochre-border bg-ochre-soft ${opacity}`;
    return `border-parked-border bg-parked-soft ${opacity}`;
  }

  submit(): void {
    const text = this.draft.trim();
    if (!text) return;
    this.addFear.emit(text);
    this.draft = '';
  }
}
