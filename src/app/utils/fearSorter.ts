import type { FearBucket, FearItem } from '../models/blueprint';

export const FEAR_BUCKET_META: Record<
  FearBucket,
  {
    label: string;
    shortLabel: string;
    description: string;
    mentorCue: string;
  }
> = {
  constraint: {
    label: 'Real constraint',
    shortLabel: 'Constraint',
    description: 'Safety, timing, or a real blocker — becomes one small concrete check.',
    mentorCue: 'Worth handling. One small check.',
  },
  contingency: {
    label: 'Small contingency',
    shortLabel: 'Backup',
    description: 'Manageable discomfort — stash a tiny backup and move on.',
    mentorCue: 'Pack a small backup. Move on.',
  },
  parked: {
    label: 'Parked loop',
    shortLabel: 'Parked',
    description: 'Perfectionism or a future problem — doesn’t block this run.',
    mentorCue: 'Parked safely. Not today.',
  },
};

const CONSTRAINT_RE =
  /\b(safe|safety|signal|cell|service|lost|map|weather|storm|thunder|lightning|rain|cold|hypotherm|freez|heat|water|dehydrat|allerg|med|epipen|injury|ankle|hurt|hospital|emergency|fire|burn|brake|flat|dark|sunset|partner|spouse|alone|exit|turnaround|permit|closed|time|late|schedule)\b/i;

const CONTINGENCY_RE =
  /\b(blister|hungry|snack|whin|meltdown|cry|bored|tired|sock|wet|spill|mess|cold food|burn|delay|awkward|quiet|music|parking|crowd|full|forgot|forget|backup|spare|extra|band[- ]?aid|tape|stain|tool|tight|stuck|slow|drop)\b/i;

const PARKED_RE =
  /\b(buy|gear|brand|best|expensive|upgrade|look|stupid|judge|embarrass|clueless|pro|expert|perfect|someday|next year|always|never|impress|instagram|photo|review|reddit|youtube|compare)\b/i;

export function classifyCustomFear(text: string): {
  bucket: FearBucket;
  response: string;
  promotedAction?: string;
} {
  const clean = text.trim();

  if (CONSTRAINT_RE.test(clean)) {
    return {
      bucket: 'constraint',
      response:
        'Sounds like a real boundary worth respecting. Keep it concrete: pick one 2-minute precaution that removes the guesswork.',
      promotedAction: `Write one simple rule for: "${clean.slice(0, 72)}${clean.length > 72 ? '…' : ''}"`,
    };
  }

  if (PARKED_RE.test(clean) && !CONTINGENCY_RE.test(clean)) {
    return {
      bucket: 'parked',
      response:
        'This feels like a perfection or comparison loop, not a real blocker for this first run. Keep it parked until after you come back.',
    };
  }

  if (CONTINGENCY_RE.test(clean)) {
    return {
      bucket: 'contingency',
      response:
        'Annoying if it happens, easy to absorb. Tuck one small comfort backup in place so your mind can let it go.',
      promotedAction: `Tuck one small backup for: "${clean.slice(0, 72)}${clean.length > 72 ? '…' : ''}"`,
    };
  }

  return {
    bucket: 'parked',
    response:
      'Logged and out of your head. If it starts feeling like a real blocker, flip it to Constraint or Backup with one tap.',
  };
}

export function mergeFears(
  presetFears: Omit<FearItem, 'resolved' | 'isPreset'>[],
  stateFears: FearItem[],
  dismissedPresetIds: string[],
): FearItem[] {
  const dismissed = new Set(dismissedPresetIds);
  const overrides = new Map<string, FearItem>();
  for (const f of stateFears) {
    overrides.set(f.id, f);
  }

  const merged: FearItem[] = [];
  for (const p of presetFears) {
    if (dismissed.has(p.id)) continue;
    const saved = overrides.get(p.id);
    if (saved) {
      merged.push({ ...p, ...saved, isPreset: true });
      overrides.delete(p.id);
    } else {
      merged.push({ ...p, resolved: false, isPreset: true });
    }
  }

  for (const remaining of overrides.values()) {
    merged.push(remaining);
  }

  return merged;
}
