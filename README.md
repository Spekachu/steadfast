# Steadfast

A calm, default-first decision mentor prototype for real-world first-time goals — built with **Angular 22**, **TypeScript**, and **Tailwind CSS v4**.

Live preview: https://spekachu.github.io/steadfast/

## Core UX Primitives

- **Default-First Decisions:** Every micro-choice comes pre-filled with a sensible *good enough* default and an optional `Swap` escape hatch — no blank research rabbit holes.
- **Zoomable Steps (ELI5 → Pro):** Each step sits collapsed to one clear sentence; tap **Wait, how? (zoom in)** to reveal exact physical micro-rungs and why each matters.
- **Fear Parking Lot:** Dump unrelated worries out of your head into three calm buckets — **Real constraint**, **Small contingency**, or **Parked loop** (hidden by default so perfectionism doesn't hijack today).
- **Hard Go / No-Go Spine:** 4–5 clear readiness gates that explicitly tell you when to stop researching.
- **Silent Body-Language Mentor:** No chatbot, no bubbles, no typing dots — a minimalist posture silhouette responds quietly when you zoom in, park a fear, hit all gates, or reflect.
- **Fading Training Wheels:** Completing a run (or toggling `Run #2 · Light`) tucks familiar steps away so the UI steps back as you gain confidence.

## Architecture

Everything is driven by the generic `GoalBlueprint` schema (`src/app/models/blueprint.ts`):

- `src/app/data/goals/woodsWithSon.ts` — *First Woods Outing with Your Son*
- `src/app/data/goals/calmDinnerHost.ts` — *Host a Calm Dinner for Friends*
- `src/app/data/goals/firstBikeRepair.ts` — *Patch Your Own Bike Tire*
- Plus an in-app **+ New** modal to draft custom blueprints stored locally in `localStorage`.

## Development

```bash
npm install
npm start          # local dev server
npm test           # Vitest unit tests
npm run build:pages
npm run deploy     # publishes dist/steadfast/browser to gh-pages
```
