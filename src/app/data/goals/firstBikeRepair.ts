import type { GoalBlueprint } from '../../models/blueprint';

export const FIRST_BIKE_REPAIR: GoalBlueprint = {
  id: 'first-bike-repair',
  title: 'Patch Your Own Bike Tire',
  subtitle:
    'Turn a frustrating flat into a calm 25-minute skill you own forever — no bike shop drop-off required.',
  domainLabel: 'Hands-On · Maintenance',
  commitmentWindow: '30 min on the porch',
  outcomeLine: 'Wheel back on, tire firm overnight, real quiet confidence.',
  icon: 'wrench',
  postureGlances: {
    steady: 'Slow hands beat strong hands.',
    lean_in: 'Snap a photo before loosening.',
    listening: 'You cannot ruin a spare tube.',
    nod: 'Firm pressure. You own this now.',
    reflect: 'Carry one spare tube on rides.',
  },
  gates: [
    { id: 'tools', label: 'Tools Out', shortRule: '2 levers, pump, patch kit or tube' },
    { id: 'leak', label: 'Leak Found', shortRule: 'Exact hole circled + tire checked inside' },
    { id: 'seat', label: 'Clean Seat', shortRule: 'Tube not pinched under bead' },
    { id: 'hold', label: 'Holds Air', shortRule: 'Firm after 2 hours / overnight' },
  ],
  steps: [
    {
      id: 'fbr-tools',
      phase: 'before',
      title: 'Lay everything on one towel first',
      summary: 'Working on a bright towel keeps small valve caps and sandpaper from vanishing.',
      gateId: 'tools',
      mentorCue: 'One towel, zero hunting.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: '2 plastic tire levers + patch kit (or €7 spare tube) + floor pump',
        detail: 'Never use metal butter knives or screwdrivers — plastic levers cannot scratch your rim.',
        goodEnoughReason: 'Everything fits in one hand and costs less than a single shop repair.',
      },
      alternatives: [
        {
          id: 'swap-tube',
          label: 'Swap in a brand-new spare tube (patch the old one later inside)',
          detail: 'Fastest and least messy option for your first try.',
        },
      ],
      proRungs: [
        {
          id: 'fbr-t1',
          action: 'Check the tiny raised numbers on the tire sidewall (e.g. 700×35 or 26×1.95) before buying a tube.',
          why: 'Saves a second trip to the store.',
        },
        {
          id: 'fbr-t2',
          action: 'Flip the bike gently onto its saddle and handlebars (or lean it against a wall) and take one phone photo of the rear chain/gears.',
          why: 'If you ever forget how the chain sits, the photo shows you in two seconds.',
        },
      ],
    },
    {
      id: 'fbr-find',
      phase: 'dry_run',
      title: 'Find the hole — and what caused it',
      summary: 'A new tube or patch dies in 5 minutes if the tiny thorn is still hiding in the tire.',
      gateId: 'leak',
      mentorCue: 'Check the tire before patching.',
      fadesOnRepeat: false,
      defaultChoice: {
        label: 'Lightly inflate tube + hold near a bowl of soapy water for bubbles',
        detail: 'Circle the tiny spot with a pen or chalk so you don’t lose it.',
        goodEnoughReason: 'Way more reliable than listening for a hiss in a breezy yard.',
      },
      proRungs: [
        {
          id: 'fbr-f1',
          action: 'Pry off ONLY one side of the tire bead using the plastic levers and pull the tube out from opposite the valve.',
          why: 'Leaving the far side seated makes putting everything back twice as easy.',
        },
        {
          id: 'fbr-f2',
          action: 'Run two fingers carefully inside the rubber tire casing to feel for glass, wire, or a thorn (go slow!).',
          why: 'Number one pro rule: never skip the inside sweep.',
        },
      ],
    },
    {
      id: 'fbr-patch',
      phase: 'execute',
      title: 'Buff, wait for haze, press, and reseat',
      summary: 'Patience for 90 seconds while glue turns matte is the whole secret to a permanent patch.',
      gateId: 'seat',
      mentorCue: 'Wait until glue looks matte.',
      fadesOnRepeat: false,
      defaultChoice: {
        label: 'Sand 10 strokes → thin glue → wait 2 min → press patch 60 sec',
        detail: 'Add just 2 puffs of air into the tube before tucking it back inside the tire.',
        goodEnoughReason: 'A slightly rounded tube won’t fold or pinch under the tire edge.',
      },
      proRungs: [
        {
          id: 'fbr-p1',
          action: 'Push the tire edge back on with your thumbs, working toward the valve last.',
          why: 'Avoids pinching the tube with a lever on the final stubborn inch.',
        },
        {
          id: 'fbr-p2',
          action: 'Before pumping full pressure, pinch around the whole rim to confirm zero yellow/black tube is peeking out.',
          why: 'Prevents the classic loud pop on your very first pump.',
        },
      ],
    },
    {
      id: 'fbr-hold',
      phase: 'execute',
      title: 'Pump to sidewall range and let it rest',
      summary: 'Give the tire a quick thumb-squeeze check two hours later before trusting it on the road.',
      gateId: 'hold',
      mentorCue: 'Test on the porch, not mid-commute.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'Inflate to the middle of the sidewall PSI/bar range and re-squeeze tonight',
        detail: 'If it holds firm after 2 hours, you just graduated from shop dependency.',
        goodEnoughReason: 'Removes the fear of discovering a slow leak tomorrow morning.',
      },
      proRungs: [
        {
          id: 'fbr-h1',
          action: 'If it is a rear wheel, verify brakes spin cleanly and the quick-release lever points firmly back along the frame.',
          why: 'Takes 5 seconds and guarantees a smooth first pedal.',
        },
      ],
    },
  ],
  presetFears: [
    {
      id: 'fbr-f1',
      text: 'What if I bend the rim or break the bike?',
      bucket: 'constraint',
      response: 'Stick strictly to plastic tire levers — your hands physically cannot bend an aluminum rim with them.',
      promotedAction: 'Double-check you are holding plastic levers, not metal tools',
    },
    {
      id: 'fbr-f2',
      text: 'What if the patch peels off mid-ride?',
      bucket: 'contingency',
      response: 'Wait the full 2 minutes until the glue looks dull, and keep a cheap spare tube tucked under your seat for rides.',
      promotedAction: 'Let glue dry matte before pressing the patch down',
    },
    {
      id: 'fbr-f3',
      text: 'I am just not a "handy" person.',
      bucket: 'parked',
      response: 'Nobody was born knowing tire levers. You only need to do this poorly once to own it permanently.',
    },
  ],
  debriefPrompts: [
    {
      id: 'tense',
      question: 'Which step felt the most fiddly?',
      placeholder: 'e.g., tucking the last 4 inches of tire back over the rim…',
    },
    {
      id: 'easy',
      question: 'What clicked faster than you thought?',
      placeholder: 'e.g., finding the leak with soapy bubbles took 10 seconds…',
    },
    {
      id: 'tweak',
      question: 'What will you stash in your bag for next time?',
      placeholder: 'e.g., mini pump and one spare tube…',
    },
  ],
};
