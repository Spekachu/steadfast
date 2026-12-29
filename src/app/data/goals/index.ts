import type { GoalBlueprint } from '../../models/blueprint';
import { CALM_DINNER_HOST } from './calmDinnerHost';
import { FIRST_BIKE_REPAIR } from './firstBikeRepair';
import { WOODS_WITH_SON } from './woodsWithSon';

export const BUILTIN_GOALS: GoalBlueprint[] = [
  WOODS_WITH_SON,
  CALM_DINNER_HOST,
  FIRST_BIKE_REPAIR,
];
