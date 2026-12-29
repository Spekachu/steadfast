import type { GoalBlueprint } from '../../models/blueprint';

export const WOODS_WITH_SON: GoalBlueprint = {
  id: 'woods-with-son',
  title: 'First Woods Outing with Your Son',
  subtitle:
    'A calm, well-margined morning loop where you make every call yourself — without over-researching gear or worrying if you missed something.',
  domainLabel: 'Outdoors · Parenting',
  commitmentWindow: '1 morning (2–3 hrs)',
  outcomeLine: 'Both home warm, fed, and already talking about next time.',
  icon: 'pine',
  postureGlances: {
    steady: 'Start small. Own every call.',
    lean_in: 'One strap, one pocket, no rush.',
    listening: 'Fear parked. Eyes on the trail.',
    nod: 'Good enough for Saturday. Go.',
    reflect: 'Next time, this part is yours.',
  },
  gates: [
    { id: 'route', label: 'Route', shortRule: 'Marked loop, ≤ 3 km, easy bailout' },
    { id: 'weather', label: 'Weather', shortRule: 'No storms, steady temp, dry wind' },
    { id: 'kit', label: 'Warm & Water', shortRule: 'Layers, rain shell, 2 L water, snacks' },
    { id: 'safety', label: 'Safety Net', shortRule: 'Offline map + ETA texted home' },
    { id: 'kid', label: 'Kid Buy-In', shortRule: 'He chose one tiny job or snack' },
  ],
  steps: [
    {
      id: 'wws-route',
      phase: 'before',
      title: 'Pick one forgiving loop',
      summary: 'Choose a trail you can easily cut short without turning it into a rescue mission.',
      gateId: 'route',
      mentorCue: 'Pick close and easy to bail.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'A marked 2.5–3 km loop within 30 min of home',
        detail: 'Well-trodden dirt path, real trailhead parking, gentle hills, cell signal at the lot.',
        goodEnoughReason: 'Short enough to feel effortless; long enough to feel like a real woods trip.',
      },
      alternatives: [
        {
          id: 'out-and-back',
          label: 'Out-and-back creek trail (walk 35 min, turn around)',
          detail: 'Even easier pacing control — turn around the moment energy dips.',
        },
        {
          id: 'hut-walk',
          label: 'Short trail ending at a picnic bench or alpine hut',
          detail: 'A clear destination keeps kids engaged without watching distance.',
        },
      ],
      proRungs: [
        {
          id: 'wws-r1',
          action: 'Open your map app and confirm there is a single obvious parking spot (note the exact lot name).',
          why: 'Parking stress at the trailhead sets a rushed tone before step one.',
        },
        {
          id: 'wws-r2',
          action: 'Check the elevation gain and keep it under 120 m total for the first outing.',
          why: 'Kids notice steepness fast; flat-to-rolling keeps curiosity louder than complaints.',
        },
        {
          id: 'wws-r3',
          action: 'Pick a hard turnaround time (e.g. 11:15) regardless of how far you got.',
          why: 'Pro hikers manage time first and distance second. Turning around early is a win.',
        },
      ],
    },
    {
      id: 'wws-weather',
      phase: 'before',
      title: 'Run a 60-second weather go/no-go',
      summary: 'Check the forecast for the trailhead elevation, not your living room window.',
      gateId: 'weather',
      mentorCue: 'Check wind, rain, and sunset.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'Morning window: dry, light wind, > 8°C (reschedule if thunder)',
        detail: 'Check two nights before and once more over coffee the morning of.',
        goodEnoughReason: 'A calm sky removes half the rookie friction while you build habits.',
      },
      alternatives: [
        {
          id: 'misty-ok',
          label: 'Light drizzle is fine — bring shells and shorten to 45 min',
          detail: 'Great puddle-jumping trip once you trust your layering.',
        },
      ],
      proRungs: [
        {
          id: 'wws-w1',
          action: 'Look up the nearest town or ridge forecast for your exact 3-hour window.',
          why: 'Forest shade and higher elevation usually run 3–5°C cooler than home.',
        },
        {
          id: 'wws-w2',
          action: 'Scan only three lines: rain probability, wind gusts, and sunset time.',
          why: 'Ignore hourly noise. Thunder or strong gusts mean pick another day — zero ego.',
        },
        {
          id: 'wws-w3',
          action: 'Confirm you will be back at the car at least 2 hours before sunset.',
          why: 'That leaves a generous cushion for slow pacing, detours, or a flat tire.',
        },
      ],
    },
    {
      id: 'wws-pack',
      phase: 'before',
      title: 'Pack two calm, simple bags',
      summary: 'Use what you already own. No specialty shopping allowed for run #1.',
      gateId: 'kit',
      mentorCue: 'Use what is in your kitchen.',
      fadesOnRepeat: false,
      defaultChoice: {
        label: 'Two kitchen water bottles (2 L total), snacks, shells, mini first-aid',
        detail: 'Adult carries the weight; son carries one light pack with a snack and his shell.',
        goodEnoughReason: 'Covers every realistic risk on a 3 km morning loop without owning expensive gear.',
      },
      alternatives: [
        {
          id: 'thermos',
          label: 'Add a small thermos of warm tea or cocoa for the turnaround stop',
          detail: 'Turns a simple bench break into a ritual he will remember.',
        },
        {
          id: 'carrier-backup',
          label: 'Bring a light scarf or foldable carrier if he is under 5',
          detail: 'Quiet peace of mind when little legs shut down halfway back.',
        },
      ],
      proRungs: [
        {
          id: 'wws-p1',
          action: 'Fill two 1 L reusable bottles from the tap and drop both in your side pockets.',
          why: 'Water filters are great for multi-day trips; today they are pure distraction.',
        },
        {
          id: 'wws-p2',
          action: 'Pack one rain shell and one warm fleece/sweater per person, plus 1 pair of spare socks each.',
          why: 'Dry warmth solves 90% of outdoor discomfort immediately.',
        },
        {
          id: 'wws-p3',
          action: 'Put snacks you do not normally give at home in an outer pocket (dried fruit, nuts, chocolate square).',
          why: 'Easy reach keeps morale high without unloading the whole bag.',
        },
        {
          id: 'wws-p4',
          action: 'Tuck in 4 blister strips (or band-aids), a whistle, pocket headlamp, and wet wipes.',
          why: 'Tiny, featherweight, and covers every real minor surprise.',
        },
        {
          id: 'wws-p5',
          action: 'Leave two towels and spare sneakers on the car seat.',
          why: 'Muddy finishes feel funny instead of stressful when the car is ready.',
        },
      ],
    },
    {
      id: 'wws-safety',
      phase: 'before',
      title: 'Set the invisible safety net',
      summary: 'Two minutes on Wi-Fi so nobody at home (or in your head) has to wonder.',
      gateId: 'safety',
      mentorCue: 'Leave a breadcrumb before leaving.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: 'Download offline trail map + text partner lot name and return time',
        detail: 'Include a plain rule: "Text me if you haven’t heard from me by 1:00 PM."',
        goodEnoughReason: 'Exact same habit pro solo hikers and guides rely on.',
      },
      proRungs: [
        {
          id: 'wws-s1',
          action: 'Download the trail map area while standing on home Wi-Fi, then flip Airplane Mode on for 5 seconds to verify it still loads.',
          why: 'Half of first-time map failures are discovering the tiles never cached.',
        },
        {
          id: 'wws-s2',
          action: 'Send one short text: "[Lot name], [loop], home/checking in by [time]."',
          why: 'Moves the safety burden out of your racing brain into a real system.',
        },
        {
          id: 'wws-s3',
          action: 'Charge your phone to 100% and switch on Low Power Mode at the trailhead.',
          why: 'Cold woods drain batteries fast; offline GPS barely sips power.',
        },
      ],
    },
    {
      id: 'wws-kid',
      phase: 'before',
      title: 'Give him one small piece of ownership',
      summary: 'Kids walk twice as cheerfully when they have a real role, not just marching orders.',
      gateId: 'kid',
      mentorCue: 'Make him a partner, not cargo.',
      fadesOnRepeat: false,
      defaultChoice: {
        label: 'He picks the "trail treasure" snack + carries the tiny whistle/compass',
        detail: 'Tell him the night before in two calm sentences — no hyping it into a huge event.',
        goodEnoughReason: 'Low pressure, high buy-in, and starts teaching outdoor agency early.',
      },
      alternatives: [
        {
          id: 'spotter',
          label: 'Make him Trail Sign Spotter (first person to call each blaze or marker)',
          detail: 'Secretly teaches route-finding while feeling like a game.',
        },
      ],
      proRungs: [
        {
          id: 'wws-k1',
          action: 'Have him wear the shoes he already broke in around the neighborhood — never brand-new boots.',
          why: 'Old comfortable sneakers beat stiff hiking boots every time on short dirt trails.',
        },
        {
          id: 'wws-k2',
          action: 'Clip his pack chest strap loosely and check it does not ride near his neck.',
          why: 'One pinching strap ruins a kid’s mood in ten minutes.',
        },
        {
          id: 'wws-k3',
          action: 'Set the expectation out loud: "We stop whenever we want to look at cool things, and we head back when it stops being fun."',
          why: 'Takes pressure off both of you.',
        },
      ],
    },
    {
      id: 'wws-dryrun',
      phase: 'dry_run',
      title: 'Evening living-room pack check',
      summary: 'Put both packed bags by the front door the night before so morning has zero scrambling.',
      mentorCue: 'Rehearse when stakes are zero.',
      fadesOnRepeat: true,
      defaultChoice: {
        label: '2-minute doorway dress rehearsal after dinner',
        detail: 'Put packs on in the hallway, check the zip pockets, set shoes side by side.',
        goodEnoughReason: 'Morning rushes cause 80% of forgotten items and snappy moods.',
      },
      proRungs: [
        {
          id: 'wws-d1',
          action: 'Zip both bags completely and lift his pack with two fingers — if it feels heavy to you, remove something.',
          why: 'A kid’s pack should feel barely there.',
        },
        {
          id: 'wws-d2',
          action: 'Verify car keys, wallet, and offline phone are resting together in one bowl.',
          why: 'You step out the door calm and unhurried.',
        },
      ],
    },
    {
      id: 'wws-execute',
      phase: 'execute',
      title: 'Walk slow, stop early, call it a win',
      summary: 'The real measure of run #1 is not miles — it is ending while there is still gas in the tank.',
      mentorCue: 'End on a good note.',
      fadesOnRepeat: false,
      defaultChoice: {
        label: 'First water/snack break at 20 minutes — even if nobody asked yet',
        detail: 'Stop before hunger hits, look closely at one mossy log or track, then check energy.',
        goodEnoughReason: 'Stops crankiness before it starts and teaches him to notice the woods.',
      },
      proRungs: [
        {
          id: 'wws-e1',
          action: 'At the trailhead, take one 10-second pause: point back at the car and note which way the sun sits.',
          why: 'Quiet habit that builds genuine spatial instinct.',
        },
        {
          id: 'wws-e2',
          action: 'Let him set the walking pace for the first 10 minutes.',
          why: 'Fast starts drain little legs and make parents feel like referees.',
        },
        {
          id: 'wws-e3',
          action: 'Send the "back at the car" text before putting the car in drive.',
          why: 'Closes the safety loop cleanly every single time.',
        },
      ],
    },
  ],
  presetFears: [
    {
      id: 'wws-f1',
      text: 'What if there is no cell signal and we take a wrong turn?',
      bucket: 'constraint',
      response: 'Real safety constraint — handled completely by the cached offline map and turnaround text.',
      promotedAction: 'Test offline map with Airplane Mode on while at home',
    },
    {
      id: 'wws-f2',
      text: 'What if he melts down halfway and asks to go home?',
      bucket: 'contingency',
      response: 'Normal kid outing moment. Emergency snack + permission to turn back immediately solves it with zero failure.',
      promotedAction: 'Stash one high-value "surprise snack" in the outer pocket',
    },
    {
      id: 'wws-f3',
      text: 'What if his shoes give him a blister?',
      bucket: 'contingency',
      response: 'Easy 60-second fix before it turns into tears.',
      promotedAction: 'Put 4 blister strips in the top zip before you leave',
    },
    {
      id: 'wws-f4',
      text: 'Do I need proper hiking boots, a water filter, and a nicer pack first?',
      bucket: 'parked',
      response: 'No — waiting for ideal gear stalls thousands of good mornings. Your sneakers and kitchen bottles are plenty for run #1.',
    },
    {
      id: 'wws-f5',
      text: 'What if other hikers can tell I am new at this?',
      bucket: 'parked',
      response: 'Nobody on the trail is grading you. A calm parent walking slowly with a kid always looks like they belong there.',
    },
  ],
  debriefPrompts: [
    {
      id: 'tense',
      question: 'What moment felt most tense or uncertain?',
      placeholder: 'e.g., finding the trailhead sign, pacing the last 10 minutes…',
    },
    {
      id: 'unused',
      question: 'What did you pack that you never touched?',
      placeholder: 'e.g., extra fleece, half a water bottle…',
    },
    {
      id: 'easy',
      question: 'What surprised you by feeling easier than expected?',
      placeholder: 'e.g., he loved spotting the blue trail markers…',
    },
    {
      id: 'tweak',
      question: 'One tiny tweak for Run #2?',
      placeholder: 'e.g., bring a small thermos of warm cocoa next time…',
    },
  ],
};
