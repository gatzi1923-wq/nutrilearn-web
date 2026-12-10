import type {
  DailyEnergyBalance,
  DailyHealthActivity,
  EnergyBalanceTone,
  NutrientProfile,
  NutritionGoal,
} from './types';

export const HEALTH_APP_SOURCES = [
  'Apple Health',
  'Mi Fitness',
  'Google Fit',
  'Garmin Connect',
  'Strava',
  'Samsung Health',
  'Zepp / Amazfit',
  'Fitbit',
] as const;

export function hasActivityData(activity: DailyHealthActivity | null | undefined): boolean {
  if (!activity) return false;
  return (
    (activity.totalCaloriesBurnedKcal != null && activity.totalCaloriesBurnedKcal > 0) ||
    (activity.activeCaloriesBurnedKcal != null && activity.activeCaloriesBurnedKcal > 0) ||
    (activity.steps != null && activity.steps > 0) ||
    (activity.exerciseMinutes != null && activity.exerciseMinutes > 0)
  );
}

/**
 * Computes clean comparison between logged intake and synced/entered burned calories.
 * - Prefers Total Calories Burned when available (and >= Active Burned) to prevent double-counting.
 * - Falls back cleanly to Active Burned (clearly labeled `isTotalBurn = false`) when trackers report active burn only.
 */
export function computeEnergyBalance(
  eatenKcal: number,
  activity: DailyHealthActivity | null | undefined,
  goal: NutritionGoal
): DailyEnergyBalance {
  const totalBurn =
    activity?.totalCaloriesBurnedKcal != null && activity.totalCaloriesBurnedKcal > 0
      ? activity.totalCaloriesBurnedKcal
      : null;
  const activeBurn =
    activity?.activeCaloriesBurnedKcal != null && activity.activeCaloriesBurnedKcal > 0
      ? activity.activeCaloriesBurnedKcal
      : null;

  const effectiveTotal =
    totalBurn != null && activeBurn != null
      ? Math.max(totalBurn, activeBurn)
      : totalBurn;

  const burned = effectiveTotal ?? activeBurn;
  const isTotal = effectiveTotal != null;
  const net = burned != null ? eatenKcal - burned : null;

  let tone: EnergyBalanceTone = 'ON_TRACK';
  if (net != null && isTotal) {
    if (goal === 'LOSE') {
      tone = net >= -750 && net <= -100 ? 'ON_TRACK' : net <= 150 ? 'SLIGHT_DRIFT' : 'OFF_TARGET';
    } else if (goal === 'MAINTAIN') {
      tone = net >= -250 && net <= 250 ? 'ON_TRACK' : net >= -500 && net <= 500 ? 'SLIGHT_DRIFT' : 'OFF_TARGET';
    } else {
      tone = net >= 100 && net <= 600 ? 'ON_TRACK' : net >= -150 ? 'SLIGHT_DRIFT' : 'OFF_TARGET';
    }
  }

  return {
    eatenKcal,
    burnedKcal: burned,
    activeBurnKcal: activeBurn,
    isTotalBurn: isTotal,
    netBalanceKcal: net,
    tone,
  };
}

/**
 * Optional dynamic calorie target adjustment (comparison-only = false by default).
 */
export function effectiveCalorieTarget(
  baseTargetKcal: number,
  activity: DailyHealthActivity | null | undefined,
  addActiveBurnToTarget: boolean
): number {
  if (!addActiveBurnToTarget) return baseTargetKcal;
  const active =
    activity?.activeCaloriesBurnedKcal != null && activity.activeCaloriesBurnedKcal > 0
      ? activity.activeCaloriesBurnedKcal
      : 0;
  return baseTargetKcal + active;
}

function parsePositiveNumber(raw: string | null): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(',', '.');
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseIsoDayToEpochDay(raw: string | null, fallbackEpochDay: number): number {
  if (!raw) return fallbackEpochDay;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-').map(Number);
    const utcMs = Date.UTC(y, m - 1, d);
    if (Number.isFinite(utcMs)) return Math.floor(utcMs / 86_400_000);
  }
  const asEpoch = Number(trimmed);
  if (Number.isInteger(asEpoch) && asEpoch > 15_000 && asEpoch < 50_000) return asEpoch;
  return fallbackEpochDay;
}

/**
 * Universal URL bridge for Apple Shortcuts (Apple Health, Mi Fitness, Google Fit, Garmin, Strava)
 * as well as Tasker, MacroDroid, or IFTTT:
 * `?hc_active=480&hc_resting=1780&hc_total=2260&hc_steps=8420&hc_workout=45&hc_source=Apple+Health&hc_day=2026-12-10`
 */
export function parseHealthQueryParams(search: string, fallbackEpochDay: number): DailyHealthActivity | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const active = parsePositiveNumber(params.get('hc_active') ?? params.get('active'));
  const resting = parsePositiveNumber(params.get('hc_resting') ?? params.get('resting'));
  const explicitTotal = parsePositiveNumber(params.get('hc_total') ?? params.get('total') ?? params.get('burned'));
  const steps = parsePositiveNumber(params.get('hc_steps') ?? params.get('steps'));
  const workout = parsePositiveNumber(params.get('hc_workout') ?? params.get('workout'));

  const computedTotal =
    explicitTotal ??
    (resting != null && active != null ? resting + active : resting != null ? resting : null);

  if (computedTotal == null && active == null && steps == null && workout == null) {
    return null;
  }

  const epochDay = parseIsoDayToEpochDay(params.get('hc_day') ?? params.get('day'), fallbackEpochDay);
  const rawSource = (params.get('hc_source') ?? params.get('source') ?? 'Apple Health').trim();

  return {
    epochDay,
    totalCaloriesBurnedKcal: computedTotal != null ? Math.round(computedTotal) : null,
    activeCaloriesBurnedKcal: active != null ? Math.round(active) : null,
    steps: steps != null ? Math.round(steps) : null,
    exerciseMinutes: workout != null ? Math.round(workout) : null,
    source: rawSource || 'Apple Health',
    updatedAtMillis: Date.now(),
  };
}

export function buildAppleHealthPullShortcutUrl(shortcutName = 'NutriLearn Health Sync'): string {
  return `shortcuts://run-shortcut?name=${encodeURIComponent(shortcutName)}`;
}

export function buildHealthNutritionPayload(totals: NutrientProfile, epochDay: number): Record<string, number | string> {
  const d = new Date(epochDay * 86_400_000);
  const isoDate = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  return {
    date: isoDate,
    kcal: Math.round(totals.kcal),
    proteinG: Math.round(totals.proteinG * 10) / 10,
    carbsG: Math.round(totals.carbsG * 10) / 10,
    fatG: Math.round(totals.fatG * 10) / 10,
    fiberG: Math.round(totals.fiberG * 10) / 10,
  };
}

export function buildAppleHealthPushShortcutUrl(
  totals: NutrientProfile,
  epochDay: number,
  shortcutName = 'NutriLearn Log to Health'
): string {
  const payload = JSON.stringify(buildHealthNutritionPayload(totals, epochDay));
  return `shortcuts://run-shortcut?name=${encodeURIComponent(shortcutName)}&input=text&text=${encodeURIComponent(payload)}`;
}

export function buildHealthCallbackUrlTemplate(originAndPath = 'https://gatzi1923-wq.github.io/nutrilearn-web/'): string {
  const base = originAndPath.split('?')[0].split('#')[0];
  return `${base}?hc_active=[ActiveEnergy]&hc_resting=[RestingEnergy]&hc_steps=[Steps]&hc_workout=[WorkoutMin]&hc_source=Apple%20Health`;
}
