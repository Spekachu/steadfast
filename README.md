# Steadfast

A calm, progressive-disclosure planner prototype for first-time real-world goals — built with **Angular 22**, **TypeScript**, and **Tailwind CSS v4**.

Live preview: https://spekachu.github.io/steadfast/

## What It Does

- **Bird's-Eye Overview First:** Opens on just the goal title, time requirement, and a unified numbered drawer stack (`01`–`N` readiness gates, `Do it`, and `Notes & next run`), all collapsed so the entire goal fits on one screen.
- **Layered Detail on Demand:** Open a gate to see compact step rows, expand a step for its summary and pre-filled **Default** (with optional **Swap** alternatives), and tap **How to do it** for the physical micro-step checklist.
- **Worries Panel:** Capture unrelated blockers on the sticky desktop rail (or mobile drawer) and sort them into **Needs a check**, **Backup**, or **Parked** (hidden by default so perfectionism stays out of the way). Actionable items surface under **Extra checks**.
- **Repeat-Run Simplicity:** Logging a run (or toggling `Run #2 · Light`) marks familiar steps as `Familiar` and tracks past notes locally in `localStorage`.

## Architecture

All goals use the generic `GoalBlueprint` schema (`src/app/models/blueprint.ts`) with signal-based state (`src/app/services/goal-store.service.ts`):

- `src/app/data/goals/woodsWithSon.ts` — *First Woods Outing with Your Son*
- `src/app/data/goals/calmDinnerHost.ts` — *Host a Calm Dinner for Friends*
- `src/app/data/goals/firstBikeRepair.ts` — *Patch Your Own Bike Tire*
- Plus an in-app **+ New** modal (`src/app/components/new-goal-modal.component.ts`) to draft custom blueprints saved locally.

## Development

```bash
npm install
npm start          # local dev server
npm test           # Vitest unit tests
npm run build:pages
npm run deploy     # publishes dist/steadfast/browser to gh-pages
```
