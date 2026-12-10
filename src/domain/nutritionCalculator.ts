import { ALL_NUTRIENT_TYPES, NUTRIENT_BY_ID } from './i18n';
import type {
  ActivityLevel,
  AppLanguage,
  DailyNutritionSummary,
  DailyTargets,
  FoodItem,
  MealLogEntry,
  MealSlot,
  MicronutrientIntake,
  NutrientProfile,
  NutrientStatus,
  NutrientType,
  NutritionGoal,
  UserProfile,
} from './types';

const SODIUM_MG_PER_GRAM_SALT = 387.6;

export const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  ATHLETE: 1.9,
};

export const GOAL_KCAL_DELTA: Record<NutritionGoal, number> = {
  LOSE: -400,
  MAINTAIN: 0,
  GAIN: 300,
};

export function emptyProfile(): NutrientProfile {
  return { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, micronutrients: {} };
}

export function amountOf(profile: NutrientProfile, type: NutrientType): number {
  return profile.micronutrients[type] ?? 0;
}

export function scaleProfile(profile: NutrientProfile, factor: number): NutrientProfile {
  if (!Number.isFinite(factor) || factor <= 0) return emptyProfile();
  const micros: Partial<Record<NutrientType, number>> = {};
  for (const [k, v] of Object.entries(profile.micronutrients)) {
    if (typeof v === 'number' && v > 0) {
      micros[k as NutrientType] = v * factor;
    }
  }
  return {
    kcal: profile.kcal * factor,
    proteinG: profile.proteinG * factor,
    carbsG: profile.carbsG * factor,
    fatG: profile.fatG * factor,
    fiberG: profile.fiberG * factor,
    micronutrients: micros,
    micronutrientNote: profile.micronutrientNote,
  };
}

export function addProfiles(a: NutrientProfile, b: NutrientProfile): NutrientProfile {
  const micros: Partial<Record<NutrientType, number>> = { ...a.micronutrients };
  for (const [k, v] of Object.entries(b.micronutrients)) {
    if (typeof v === 'number' && v > 0) {
      const key = k as NutrientType;
      micros[key] = (micros[key] ?? 0) + v;
    }
  }
  return {
    kcal: a.kcal + b.kcal,
    proteinG: a.proteinG + b.proteinG,
    carbsG: a.carbsG + b.carbsG,
    fatG: a.fatG + b.fatG,
    fiberG: a.fiberG + b.fiberG,
    micronutrients: micros,
  };
}

export function scalePer100(per100: NutrientProfile, gramsOrMl: number): NutrientProfile {
  if (gramsOrMl <= 0) return emptyProfile();
  return scaleProfile(per100, gramsOrMl / 100);
}

export function rescaleMealEntry(
  entry: MealLogEntry,
  newGramsOrMl: number,
  newMealSlot: MealSlot = entry.mealSlot,
  newFoodName: string = entry.foodName
): MealLogEntry {
  const clamped = Math.max(0, newGramsOrMl);
  const nutrients =
    clamped <= 0
      ? emptyProfile()
      : entry.gramsOrMl > 0
      ? scaleProfile(entry.nutrients, clamped / entry.gramsOrMl)
      : entry.nutrients;
  return {
    ...entry,
    gramsOrMl: clamped,
    mealSlot: newMealSlot,
    foodName: newFoodName.trim() || entry.foodName,
    nutrients,
  };
}

export interface CustomMixCalculation {
  totalVolumeMl: number;
  baseIngredientGrams: number;
  waterMl: number;
  addedSaltGrams: number;
  nutrients: NutrientProfile;
  summaryLabel: string;
}

export function calculateCustomMix(
  baseFood: FoodItem,
  totalVolumeMl: number,
  baseRatioPercent: number,
  addedSaltGrams = 0
): CustomMixCalculation {
  const clampedTotal = Math.max(0, totalVolumeMl);
  const clampedRatio = Math.min(100, Math.max(0, baseRatioPercent));
  const clampedSalt = Math.max(0, addedSaltGrams);

  const baseGrams = clampedTotal * (clampedRatio / 100);
  const waterMl = clampedTotal - baseGrams;
  const baseNutrients = scalePer100(baseFood.nutrientsPer100, baseGrams);

  const finalNutrients: NutrientProfile =
    clampedSalt > 0
      ? {
          ...baseNutrients,
          micronutrients: {
            ...baseNutrients.micronutrients,
            SODIUM: (baseNutrients.micronutrients.SODIUM ?? 0) + clampedSalt * SODIUM_MG_PER_GRAM_SALT,
          },
        }
      : baseNutrients;

  const saltPart = clampedSalt > 0 ? ` + ${clampedSalt}g salt` : '';
  const summaryLabel = `${Math.round(clampedTotal)} ml mix (${Math.round(clampedRatio)}% ${baseFood.name}: ${Math.round(
    baseGrams
  )}${baseFood.per100Unit} + ${Math.round(waterMl)} ml water${saltPart})`;

  return {
    totalVolumeMl: clampedTotal,
    baseIngredientGrams: baseGrams,
    waterMl,
    addedSaltGrams: clampedSalt,
    nutrients: finalNutrients,
    summaryLabel,
  };
}

export function defaultDailyTargets(sex: 'MALE' | 'FEMALE' = 'MALE'): DailyTargets {
  const rdas: Partial<Record<NutrientType, number>> = {};
  for (const type of ALL_NUTRIENT_TYPES) {
    const def = NUTRIENT_BY_ID[type];
    rdas[type] = sex === 'FEMALE' ? def.defaultFemaleRda : def.defaultMaleRda;
  }
  return {
    kcal: 2200,
    proteinG: 150,
    carbsG: 230,
    fatG: 70,
    fiberG: 32,
    micronutrientRdas: rdas,
  };
}

export function calculateDailyTargets(profile: UserProfile): DailyTargets {
  const baseBmr = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  const bmr = profile.biologicalSex === 'MALE' ? baseBmr + 5 : baseBmr - 161;
  const tdee = bmr * ACTIVITY_MULTIPLIER[profile.activityLevel];
  const targetKcal = Math.max(1200, Math.round(tdee + GOAL_KCAL_DELTA[profile.goal]));

  const minProtein = (targetKcal * 0.2) / 4;
  const maxProtein = (targetKcal * 0.35) / 4;
  const proteinG = Math.round(Math.min(maxProtein, Math.max(minProtein, profile.weightKg * 1.8)));
  const fatG = Math.round((targetKcal * 0.28) / 9);
  const remainingKcal = Math.max(0, targetKcal - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingKcal / 4);
  const fiberG = Math.round(Math.max(25, (targetKcal / 1000) * 14));

  const rdas: Partial<Record<NutrientType, number>> = {};
  for (const type of ALL_NUTRIENT_TYPES) {
    const def = NUTRIENT_BY_ID[type];
    rdas[type] = profile.biologicalSex === 'FEMALE' ? def.defaultFemaleRda : def.defaultMaleRda;
  }

  return { kcal: targetKcal, proteinG, carbsG, fatG, fiberG, micronutrientRdas: rdas };
}

export function rdaFor(targets: DailyTargets, type: NutrientType): number {
  return targets.micronutrientRdas[type] ?? NUTRIENT_BY_ID[type].defaultMaleRda;
}

export function classifyStatus(type: NutrientType, consumed: number, rda: number): NutrientStatus {
  const ul = NUTRIENT_BY_ID[type].upperLimit;
  if (ul !== null && consumed > ul) return 'HIGH';
  const pct = rda > 0 ? (consumed / rda) * 100 : 0;
  if (pct < 75) return 'LOW';
  if (ul === null && pct > 300) return 'HIGH';
  return 'OPTIMAL';
}

export function aggregateDay(
  epochDay: number,
  entries: MealLogEntry[],
  targets: DailyTargets
): DailyNutritionSummary {
  const totals = entries.reduce((acc, e) => addProfiles(acc, e.nutrients), emptyProfile());
  const micronutrientStatuses: MicronutrientIntake[] = ALL_NUTRIENT_TYPES.map((type) => {
    const consumed = amountOf(totals, type);
    const rda = Math.max(0.001, rdaFor(targets, type));
    const percentOfRda = (consumed / rda) * 100;
    const status = classifyStatus(type, consumed, rda);
    return {
      type,
      consumed,
      rda,
      upperLimit: NUTRIENT_BY_ID[type].upperLimit,
      percentOfRda,
      status,
    };
  });
  return { epochDay, entries, totals, targets, micronutrientStatuses };
}

export function todayEpochDay(): number {
  const now = new Date();
  const utcMidnight = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor(utcMidnight / 86_400_000);
}

export function epochDayToDate(epochDay: number): Date {
  return new Date(epochDay * 86_400_000);
}

export const MEAL_SLOT_DISPLAY_ORDER: MealSlot[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

export function mealSlotForHour(hourOfDay: number): MealSlot {
  if (hourOfDay >= 5 && hourOfDay <= 10) return 'BREAKFAST';
  if (hourOfDay >= 11 && hourOfDay <= 14) return 'LUNCH';
  if (hourOfDay >= 15 && hourOfDay <= 17) return 'SNACK';
  if (hourOfDay >= 18 && hourOfDay <= 21) return 'DINNER';
  return 'SNACK';
}

export function mealSlotForTimestamp(epochMillis: number): MealSlot {
  return mealSlotForHour(new Date(epochMillis).getHours());
}

export function mealSlotForNow(now: Date = new Date()): MealSlot {
  return mealSlotForHour(now.getHours());
}

export function formatTimeHHmm(epochMillis: number): string {
  const d = new Date(epochMillis);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatEpochDayShort(epochDay: number, lang: AppLanguage): { weekday: string; dayNum: string; isToday: boolean } {
  const d = epochDayToDate(epochDay);
  const locale = lang === 'GERMAN' ? 'de-DE' : 'en-US';
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(d);
  const dayNum = String(d.getUTCDate());
  return { weekday, dayNum, isToday: epochDay === todayEpochDay() };
}
