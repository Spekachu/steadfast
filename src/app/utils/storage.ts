import type { GoalBlueprint, GoalState } from '../models/blueprint';

const STATE_PREFIX = 'steadfast:state:v1:';
const CUSTOM_GOALS_KEY = 'steadfast:custom-goals:v1';
const ACTIVE_GOAL_KEY = 'steadfast:active-goal:v1';

export function createEmptyGoalState(): GoalState {
  return {
    completedStepIds: [],
    completedRungIds: [],
    acceptedDefaultStepIds: [],
    selectedAlternatives: {},
    fears: [],
    dismissedPresetFearIds: [],
    debriefDraft: {},
    runsCompleted: 0,
    runLog: [],
    previewRepeatMode: false,
  };
}

export function loadGoalState(goalId: string): GoalState {
  try {
    const raw = window.localStorage.getItem(`${STATE_PREFIX}${goalId}`);
    if (!raw) return createEmptyGoalState();
    const parsed = JSON.parse(raw) as Partial<GoalState>;
    return {
      ...createEmptyGoalState(),
      ...parsed,
      completedStepIds: Array.isArray(parsed.completedStepIds) ? parsed.completedStepIds : [],
      completedRungIds: Array.isArray(parsed.completedRungIds) ? parsed.completedRungIds : [],
      acceptedDefaultStepIds: Array.isArray(parsed.acceptedDefaultStepIds)
        ? parsed.acceptedDefaultStepIds
        : [],
      selectedAlternatives:
        parsed.selectedAlternatives && typeof parsed.selectedAlternatives === 'object'
          ? parsed.selectedAlternatives
          : {},
      fears: Array.isArray(parsed.fears) ? parsed.fears : [],
      dismissedPresetFearIds: Array.isArray(parsed.dismissedPresetFearIds)
        ? parsed.dismissedPresetFearIds
        : [],
      debriefDraft:
        parsed.debriefDraft && typeof parsed.debriefDraft === 'object' ? parsed.debriefDraft : {},
      runsCompleted: typeof parsed.runsCompleted === 'number' ? parsed.runsCompleted : 0,
      runLog: Array.isArray(parsed.runLog) ? parsed.runLog : [],
      previewRepeatMode: Boolean(parsed.previewRepeatMode),
    };
  } catch {
    return createEmptyGoalState();
  }
}

export function saveGoalState(goalId: string, state: GoalState): void {
  try {
    window.localStorage.setItem(`${STATE_PREFIX}${goalId}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}

export function loadCustomGoals(): GoalBlueprint[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_GOALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GoalBlueprint[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomGoals(goals: GoalBlueprint[]): void {
  try {
    window.localStorage.setItem(CUSTOM_GOALS_KEY, JSON.stringify(goals));
  } catch {
    // Ignore storage quota errors.
  }
}

export function loadActiveGoalId(fallbackId: string): string {
  try {
    return window.localStorage.getItem(ACTIVE_GOAL_KEY) || fallbackId;
  } catch {
    return fallbackId;
  }
}

export function saveActiveGoalId(goalId: string): void {
  try {
    window.localStorage.setItem(ACTIVE_GOAL_KEY, goalId);
  } catch {
    // Ignore storage errors.
  }
}
