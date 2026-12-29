import { Component, computed, input } from '@angular/core';
import type { MentorPosture } from '../models/blueprint';

const POSTURE_LABELS: Record<MentorPosture, { label: string; hint: string }> = {
  steady: { label: 'Quietly standing by', hint: 'Balanced posture · unhurried gaze' },
  lean_in: { label: 'Leaning in', hint: 'Closer focus · showing the small move' },
  listening: { label: 'Listening · parked', hint: 'Open hand · holding that worry for you' },
  nod: { label: 'Quiet nod', hint: 'Shoulders relaxed · ready to go' },
  reflect: { label: 'Stepping back', hint: 'Arms eased · this part is yours now' },
};

@Component({
  selector: 'app-mentor-glance',
  standalone: true,
  template: `
    <aside
      class="flex items-center gap-4 rounded-2xl border px-4 py-3.5 transition-all duration-300"
      [class]="containerClass()"
      [attr.data-posture]="posture()"
      aria-live="polite"
      aria-label="Silent mentor glance"
    >
      <!-- Minimalist ink-on-linen body-language medallion (no chat wall) -->
      <div
        class="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border transition-colors duration-300"
        [class]="medallionClass()"
      >
        <svg
          viewBox="0 0 64 64"
          class="h-14 w-14"
          fill="none"
          aria-hidden="true"
        >
          <!-- Soft horizon arc inside medallion -->
          <path
            d="M10 49 Q32 44 54 49"
            stroke="currentColor"
            stroke-opacity="0.16"
            stroke-width="1.5"
            stroke-linecap="round"
          />

          <g class="mentor-breathing">
            <!-- Torso / cloak shoulders -->
            <g class="mentor-body" [style.transform]="bodyTransform()">
              <path
                d="M19 52 C19 41 24 34 32 34 C40 34 45 41 45 52"
                fill="var(--color-ink-strong)"
                fill-opacity="0.09"
                stroke="var(--color-ink-strong)"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <!-- Subtle scarf / collar line -->
              <path
                d="M27 35 Q32 40 37 35"
                stroke="var(--color-cedar)"
                stroke-width="2"
                stroke-linecap="round"
              />

              <!-- Right arm (gestures: pointing/leaning, open palm listening, thumbs-ready nod) -->
              <g
                class="mentor-arm"
                style="transform-origin: 41px 38px"
                [style.transform]="armTransform()"
              >
                <path
                  d="M41 38 Q48 41 51 35"
                  stroke="var(--color-ink-strong)"
                  stroke-width="2.1"
                  stroke-linecap="round"
                />
                @if (posture() === 'listening') {
                  <circle cx="51.5" cy="34" r="2.6" fill="var(--color-cedar-soft)" stroke="var(--color-cedar)" stroke-width="1.6" />
                } @else if (posture() === 'lean_in') {
                  <circle cx="51.5" cy="34.5" r="2" fill="var(--color-ochre)" />
                } @else if (posture() === 'nod') {
                  <path
                    d="M49 34 L51.5 36.2 L55 31.5"
                    stroke="var(--color-moss)"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                } @else {
                  <circle cx="51" cy="35" r="1.7" fill="var(--color-ink-strong)" />
                }
              </g>

              <!-- Head -->
              <g
                class="mentor-head"
                style="transform-origin: 32px 28px"
                [style.transform]="headTransform()"
              >
                <circle
                  cx="32"
                  cy="24"
                  r="8.2"
                  fill="var(--color-surface)"
                  stroke="var(--color-ink-strong)"
                  stroke-width="2"
                />
                <!-- Subtle brimmed field-hat stroke for warm grounded character -->
                <path
                  d="M22.5 21 C26 19 38 19 41.5 21"
                  stroke="var(--color-ink-strong)"
                  stroke-width="1.9"
                  stroke-linecap="round"
                />
                <path
                  d="M26 20 C27 14.5 37 14.5 38 20"
                  fill="var(--color-ink-strong)"
                  fill-opacity="0.12"
                  stroke="var(--color-ink-strong)"
                  stroke-width="1.7"
                  stroke-linejoin="round"
                />
                <!-- Minimalist eyes & calm mouth line -->
                <circle cx="29.4" cy="24.5" r="1" fill="var(--color-ink-strong)" />
                <circle cx="34.6" cy="24.5" r="1" fill="var(--color-ink-strong)" />
                <path
                  [attr.d]="mouthPath()"
                  stroke="var(--color-ink-strong)"
                  stroke-width="1.35"
                  stroke-linecap="round"
                  fill="none"
                />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div class="min-w-0 flex-1 space-y-0.5">
        <div class="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-faint">
          <span class="h-1.5 w-1.5 rounded-full transition-colors duration-300" [class]="dotClass()"></span>
          <span>{{ meta().label }}</span>
        </div>
        <p class="font-serif text-[1.08rem] leading-snug italic text-ink-strong tracking-[-0.01em]">
          “{{ cue() }}”
        </p>
        <p class="text-xs text-ink-soft">{{ meta().hint }}</p>
      </div>
    </aside>
  `,
})
export class MentorGlanceComponent {
  readonly posture = input.required<MentorPosture>();
  readonly cue = input.required<string>();

  readonly meta = computed(() => POSTURE_LABELS[this.posture()]);

  readonly containerClass = computed(() => {
    switch (this.posture()) {
      case 'nod':
        return 'bg-gradient-to-r from-[#f1f6f1] to-surface border-moss-border shadow-[var(--shadow-paper-sm)]';
      case 'listening':
        return 'bg-gradient-to-r from-[#faf1eb] to-surface border-cedar-border shadow-[var(--shadow-paper-sm)]';
      case 'lean_in':
        return 'bg-surface border-ochre-border shadow-[var(--shadow-paper-sm)]';
      case 'reflect':
        return 'bg-surface border-moss-border/70 shadow-[var(--shadow-paper-xs)]';
      default:
        return 'bg-surface border-ink-strong/11 shadow-[var(--shadow-paper-sm)]';
    }
  });

  readonly medallionClass = computed(() => {
    switch (this.posture()) {
      case 'nod':
        return 'bg-moss-soft border-moss-border text-moss-ink';
      case 'listening':
        return 'bg-cedar-soft border-cedar-border text-cedar-ink';
      case 'lean_in':
        return 'bg-ochre-soft border-ochre-border text-ochre';
      case 'reflect':
        return 'bg-moss-soft/70 border-moss-border text-moss-ink';
      default:
        return 'bg-surface-muted border-ink-strong/12 text-ink-soft';
    }
  });

  readonly dotClass = computed(() => {
    switch (this.posture()) {
      case 'nod':
      case 'reflect':
        return 'bg-moss';
      case 'listening':
        return 'bg-cedar';
      case 'lean_in':
        return 'bg-ochre';
      default:
        return 'bg-ink-faint';
    }
  });

  readonly bodyTransform = computed(() => {
    switch (this.posture()) {
      case 'lean_in':
        return 'translate(1px, 0px) rotate(3deg)';
      case 'reflect':
        return 'translate(-0.5px, 0.5px) rotate(-2.5deg)';
      default:
        return 'translate(0px, 0px) rotate(0deg)';
    }
  });

  readonly headTransform = computed(() => {
    switch (this.posture()) {
      case 'lean_in':
        return 'translate(1px, 0.5px) rotate(4deg)';
      case 'listening':
        return 'translate(0px, 0px) rotate(-5deg)';
      case 'nod':
        return 'translate(0px, 1.4px) rotate(0deg)';
      case 'reflect':
        return 'translate(-0.5px, -0.5px) rotate(-3deg)';
      default:
        return 'translate(0px, 0px) rotate(0deg)';
    }
  });

  readonly armTransform = computed(() => {
    switch (this.posture()) {
      case 'lean_in':
        return 'rotate(-16deg) translate(1px, -1px)';
      case 'listening':
        return 'rotate(-28deg) translate(0px, -2px)';
      case 'nod':
        return 'rotate(-8deg) translate(0px, -1px)';
      case 'reflect':
        return 'rotate(14deg) translate(-1px, 2px)';
      default:
        return 'rotate(8deg) translate(0px, 2px)';
    }
  });

  readonly mouthPath = computed(() => {
    switch (this.posture()) {
      case 'nod':
      case 'reflect':
        return 'M29.5 28 Q32 30 34.5 28';
      case 'listening':
        return 'M30 28.4 L34 28.4';
      default:
        return 'M29.8 28.2 Q32 29.3 34.2 28.2';
    }
  });
}
