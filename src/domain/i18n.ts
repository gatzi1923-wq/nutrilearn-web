import { CATEGORIES_DE, FOOD_NAMES_DE } from '../data/generated/seededFoods';
import { NUTRIENT_DEFINITIONS } from '../data/generated/nutrients';
import type {
  ActivityLevel,
  AiSpeedMode,
  AppLanguage,
  BiologicalSex,
  DeficiencyRiskLevel,
  FoodItem,
  MealSlot,
  NutrientCategory,
  NutrientDefinition,
  NutrientStatus,
  NutrientStorageProfile,
  NutrientType,
  NutritionGoal,
  ThemeMode,
} from './types';

export const NUTRIENT_BY_ID: Record<NutrientType, NutrientDefinition> = Object.fromEntries(
  NUTRIENT_DEFINITIONS.map((n) => [n.id, n])
) as Record<NutrientType, NutrientDefinition>;

export const ALL_NUTRIENT_TYPES: NutrientType[] = NUTRIENT_DEFINITIONS.map((n) => n.id);

export function t(lang: AppLanguage, en: string, de: string): string {
  return lang === 'GERMAN' ? de : en;
}

export function localizedNutrientName(type: NutrientType, lang: AppLanguage): string {
  const def = NUTRIENT_BY_ID[type];
  return lang === 'GERMAN' ? def.displayNameDe : def.displayName;
}

export function localizedCategoryLabel(category: NutrientCategory, lang: AppLanguage): string {
  if (lang === 'ENGLISH') {
    if (category === 'VITAMINS') return 'Vitamins';
    if (category === 'MINERALS_ELECTROLYTES') return 'Minerals & Electrolytes';
    return 'Trace Elements';
  }
  if (category === 'VITAMINS') return 'Vitamine';
  if (category === 'MINERALS_ELECTROLYTES') return 'Mineralstoffe & Elektrolyte';
  return 'Spurenelemente';
}

export function localizedFoodName(canonicalName: string, lang: AppLanguage): string {
  if (lang === 'ENGLISH') return canonicalName;
  if (FOOD_NAMES_DE[canonicalName]) return FOOD_NAMES_DE[canonicalName];
  if (canonicalName.endsWith(' Mix')) {
    const base = canonicalName.slice(0, -4);
    if (FOOD_NAMES_DE[base]) return `${FOOD_NAMES_DE[base]}-Mix`;
  }
  return canonicalName;
}

export function localizedFoodCategory(canonicalCategory: string, lang: AppLanguage): string {
  if (lang === 'ENGLISH') return canonicalCategory;
  return CATEGORIES_DE[canonicalCategory] ?? canonicalCategory;
}

export function matchesBilingualQuery(food: FoodItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const deName = (FOOD_NAMES_DE[food.name] ?? '').toLowerCase();
  const deCat = (CATEGORIES_DE[food.category] ?? '').toLowerCase();
  return (
    food.name.toLowerCase().includes(q) ||
    deName.includes(q) ||
    food.category.toLowerCase().includes(q) ||
    deCat.includes(q) ||
    (food.brand?.toLowerCase().includes(q) ?? false)
  );
}

export function localizedMealSlot(slot: MealSlot, lang: AppLanguage): string {
  const map: Record<MealSlot, [string, string]> = {
    BREAKFAST: ['Breakfast', 'Frühstück'],
    LUNCH: ['Lunch', 'Mittagessen'],
    DINNER: ['Dinner', 'Abendessen'],
    SNACK: ['Snack', 'Snack'],
  };
  return lang === 'GERMAN' ? map[slot][1] : map[slot][0];
}

export function localizedStatus(status: NutrientStatus, lang: AppLanguage): string {
  const map: Record<NutrientStatus, [string, string]> = {
    LOW: ['Low', 'Niedrig'],
    OPTIMAL: ['Optimal', 'Optimal'],
    HIGH: ['High', 'Hoch'],
  };
  return lang === 'GERMAN' ? map[status][1] : map[status][0];
}

export function localizedSex(sex: BiologicalSex, lang: AppLanguage): string {
  return sex === 'MALE' ? t(lang, 'Male', 'Männlich') : t(lang, 'Female', 'Weiblich');
}

export function localizedActivity(level: ActivityLevel, lang: AppLanguage): string {
  const map: Record<ActivityLevel, [string, string]> = {
    SEDENTARY: ['Sedentary', 'Sitzend'],
    LIGHT: ['Light (1–3d/wk)', 'Leicht (1–3×/Wo.)'],
    MODERATE: ['Moderate (3–5d/wk)', 'Moderat (3–5×/Wo.)'],
    ACTIVE: ['Active (6–7d/wk)', 'Aktiv (6–7×/Wo.)'],
    ATHLETE: ['Athlete (2×/day)', 'Sportler (2×/Tag)'],
  };
  return lang === 'GERMAN' ? map[level][1] : map[level][0];
}

export function localizedGoal(goal: NutritionGoal, lang: AppLanguage): string {
  const map: Record<NutritionGoal, [string, string]> = {
    LOSE: ['Lose Fat', 'Abnehmen'],
    MAINTAIN: ['Maintain', 'Halten'],
    GAIN: ['Build Muscle', 'Aufbauen'],
  };
  return lang === 'GERMAN' ? map[goal][1] : map[goal][0];
}

export function localizedTheme(mode: ThemeMode, lang: AppLanguage): string {
  const map: Record<ThemeMode, [string, string]> = {
    SYSTEM: ['System', 'System'],
    LIGHT: ['Light', 'Hell'],
    DARK: ['Dark', 'Dunkel'],
  };
  return lang === 'GERMAN' ? map[mode][1] : map[mode][0];
}

export function localizedSpeedMode(mode: AiSpeedMode, lang: AppLanguage): string {
  const map: Record<AiSpeedMode, [string, string]> = {
    FAST_FLASH: ['Balanced Fast (Gemini 4 Hydrogen)', 'Ausgewogen Schnell (Gemini 4 Hydrogen)'],
    ULTRA_FAST_LITE: ['Ultra-Fast (Gemini 3.5 Flash-Lite)', 'Ultra-Schnell (Gemini 3.5 Flash-Lite)'],
    DEEP_HYDROGEN: ['Deep Analysis (Gemini 4 Hydrogen)', 'Tiefenanalyse (Gemini 4 Hydrogen)'],
  };
  return lang === 'GERMAN' ? map[mode][1] : map[mode][0];
}

export function localizedRiskLevel(risk: DeficiencyRiskLevel, lang: AppLanguage): string {
  const map: Record<DeficiencyRiskLevel, [string, string]> = {
    HIGH_RISK: ['High Deficit Risk', 'Hohes Mangelrisiko'],
    CHRONIC_DEFICIT: ['Persistent Deficit', 'Anhaltendes Defizit'],
    WATCH: ['Watch', 'Beobachten'],
    HEALTHY: ['Healthy Trend', 'Gesunder Trend'],
    INSUFFICIENT_DATA: ['Need More Data', 'Mehr Daten nötig'],
  };
  return lang === 'GERMAN' ? map[risk][1] : map[risk][0];
}

export function localizedStorageNote(profile: NutrientStorageProfile, lang: AppLanguage): string {
  const map: Record<NutrientStorageProfile, [string, string]> = {
    WATER_SOLUBLE_DAILY: ['Daily replenishment needed', 'Tägliche Zufuhr nötig'],
    MODERATE_STORE: ['Short-term body stores', 'Mittelfristige Körperspeicher'],
    LONG_TERM_STORE: ['Long-term body reserves', 'Langfristige Körperreserven'],
  };
  return lang === 'GERMAN' ? map[profile][1] : map[profile][0];
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value >= 100) return Math.round(value).toString();
  if (value >= 1) return value.toFixed(1).replace(/\.0$/, '');
  return value.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
}

export function formatNutrientAmount(value: number, type: NutrientType): string {
  return `${formatNumber(value)} ${NUTRIENT_BY_ID[type].unit}`;
}
