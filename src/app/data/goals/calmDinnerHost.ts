import type { GoalBlueprint } from '../../models/blueprint';

export const CALM_DINNER_HOST: GoalBlueprint = {
  id: 'calm-dinner-host',
  title: 'Host a Calm Dinner for Friends',
  subtitle:
    'A warm, unhurried evening for 4–6 people where you actually sit down and enjoy your own table instead of sprinting in the kitchen.',
  domainLabel: 'Hospitality · Cooking',
  commitmentWindow: '1 evening (2 hrs prep)',
  outcomeLine: 'Food served warm, kitchen mostly calm, guests lingering past dessert.',
  icon: 'utensils',
  postureGlances: {
    steady: 'Simple food, warm room. Enough.',
    lean_in: 'One pot takes the clock away.',
    listening: 'Nobody came to inspect baseboards.',
    nod: 'Table is set. Put your shoulders down.',
    reflect: 'Repeat the dish that gave you peace.',
  },
  gates: [
    { id: 'menu', label: 'Menu', shortRule: '1 forgiven main + 1 store-bought side' },
    { id: 'diet', label: 'Allergies', shortRule: 'Quick check sent 3 days out' },
    { id: 'prep', label: 'Buffer', shortRule: 'Cooking done 30 min before arrival' },
    { id: 'vibe', label: 'Room', shortRule: 'Warm lamps, water on table, playlist queued' },
  ],
  steps: [
    {
      id: 'cdh-menu',
      phase: 'before',
      title: 'Lock in a forgiving one-pot main',
      summary: 'Pick something that gets *better* when it sits for 20 minutes while people talk.',
      gateId: 'menu',
      mentorCue: 'Ban last-minute frying.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'Simmered lentil curry or baked pasta + crusty bakery bread + bagged salad',
        detail: 'Zero last-second timing, stays warm effortlessly, easy to scale.',
        goodEnoughReason: 'Warm hospitality beats flashy plating every single night.',
      },
      alternatives: [
        {
          id: 'build-bowl',
          label: 'Build-your-own taco / grain bowls',
          detail: 'Handles mixed diets with zero extra pots.',
        },
        {
          id: 'soup-night',
          label: 'Big pot of soup + good cheese board',
          detail: 'Virtually impossible to overcook or serve cold.',
        },
      ],
      proRungs: [
        {
          id: 'cdh-m1',
          action: 'Pick a main you have cooked at least once before — never test a brand-new recipe on guests.',
          why: 'Removes 90% of kitchen stress immediately.',
        },
        {
          id: 'cdh-m2',
          action: 'Buy dessert from a bakery instead of baking from scratch.',
          why: 'Frees an entire hour and lets you greet guests calm.',
        },
      ],
    },
    {
      id: 'cdh-diet',
      phase: 'before',
      title: 'Send one tiny dietary check',
      summary: 'Avoid guessing or awkward dinner-table surprises.',
      gateId: 'diet',
      mentorCue: 'Ask early in one sentence.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'One text: "Excited for Friday — any allergies or things you skip?"',
        detail: 'Send 3 days ahead before buying groceries.',
        goodEnoughReason: 'Prevents last-minute detours and makes guests feel genuinely considered.',
      },
      proRungs: [
        {
          id: 'cdh-d1',
          action: 'Plan one naturally vegan/gluten-free dish if anyone has restrictions so nobody gets a sad side salad.',
          why: 'Everyone eats the same warm meal together.',
        },
      ],
    },
    {
      id: 'cdh-dryrun',
      phase: 'dry_run',
      title: 'Set the stage 30 minutes before doors',
      summary: 'Give yourself a real buffer to change shirts, wash your hands, and exhale.',
      gateId: 'prep',
      mentorCue: 'Be done before the doorbell rings.',
      fadesOnRepeat: false,
      defaultChoice: {
        label: 'Table set, sink empty, dishwasher emptied, snacks out by T-30 min',
        detail: 'Use a timer for "tools down" so you stop tinkering.',
        goodEnoughReason: 'Guests feel your calm immediately when you answer the door smiling.',
      },
      proRungs: [
        {
          id: 'cdh-p1',
          action: 'Empty the dishwasher completely before guests arrive.',
          why: 'Dirty plates vanish straight inside without piling up around your elbow.',
        },
        {
          id: 'cdh-p2',
          action: 'Put a pitcher of cold water and glasses on the table now.',
          why: 'Removes the awkward "let me fetch drinks for 6 people" shuffle.',
        },
      ],
    },
    {
      id: 'cdh-vibe',
      phase: 'execute',
      title: 'Switch off overhead lights and press play',
      summary: 'Atmosphere does 70% of the work of making an ordinary room feel magical.',
      gateId: 'vibe',
      mentorCue: 'Lamps on, overheads off.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'Two warm lamps + one low instrumental playlist + bathroom towel swap',
        detail: 'Volume just loud enough to fill a quiet beat without raising voices.',
        goodEnoughReason: 'Lowers everyone’s shoulders within five seconds of walking in.',
      },
      proRungs: [
        {
          id: 'cdh-v1',
          action: 'Crack a window for 5 minutes before arrival so the room smells crisp.',
          why: 'Cooking smells hit harder right when you step through the door.',
        },
        {
          id: 'cdh-v2',
          action: 'Queue a 3-hour playlist so you never touch your phone mid-conversation.',
          why: 'Presence is the real luxury.',
        },
      ],
    },
  ],
  presetFears: [
    {
      id: 'cdh-f1',
      text: 'What if someone has an allergy I forgot to ask about?',
      bucket: 'constraint',
      response: 'Send the one-line text three days before shopping.',
      promotedAction: 'Check dietary needs before buying groceries',
    },
    {
      id: 'cdh-f2',
      text: 'What if the main dish finishes late or slightly cool?',
      bucket: 'contingency',
      response: 'Put bread, olives, or cut apples on the table early. Nobody cares if the main lands 15 minutes later.',
      promotedAction: 'Keep one zero-prep nibble ready for the arrival gap',
    },
    {
      id: 'cdh-f3',
      text: 'My apartment isn’t clean enough / furniture doesn’t match.',
      bucket: 'parked',
      response: 'Clear the table, bathroom counter, and entryway. Close bedroom doors and dim the lights — nobody remembers dust.',
    },
    {
      id: 'cdh-f4',
      text: 'What if conversation gets awkward?',
      bucket: 'parked',
      response: 'Warm food and low lighting relax people fast. One easy opening question ("what have you been reading/cooking lately?") is enough.',
    },
  ],
  debriefPrompts: [
    {
      id: 'tense',
      question: 'When did the clock feel tightest?',
      placeholder: 'e.g., chopping salad right when the first guest knocked…',
    },
    {
      id: 'unused',
      question: 'What effort did nobody even notice?',
      placeholder: 'e.g., agonizing over napkins or scrubbing the oven…',
    },
    {
      id: 'easy',
      question: 'What worked so well you should steal it next time?',
      placeholder: 'e.g., bakery bread + warm lamps made the whole room glow…',
    },
    {
      id: 'tweak',
      question: 'One tiny tweak for next dinner?',
      placeholder: 'e.g., invite people 30 min earlier for tea first…',
    },
  ],
};
