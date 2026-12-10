export type NutrientCategory = 'VITAMINS' | 'MINERALS_ELECTROLYTES' | 'TRACE_ELEMENTS';
export type NutrientUnit = 'mg' | 'µg';

export type NutrientType =
  | 'VITAMIN_A'
  | 'VITAMIN_B1'
  | 'VITAMIN_B2'
  | 'VITAMIN_B3'
  | 'VITAMIN_B5'
  | 'VITAMIN_B6'
  | 'VITAMIN_B7'
  | 'VITAMIN_B9'
  | 'VITAMIN_B12'
  | 'VITAMIN_C'
  | 'VITAMIN_D'
  | 'VITAMIN_E'
  | 'VITAMIN_K'
  | 'CALCIUM'
  | 'PHOSPHORUS'
  | 'POTASSIUM'
  | 'SODIUM'
  | 'MAGNESIUM'
  | 'IRON'
  | 'ZINC'
  | 'IODINE'
  | 'SELENIUM'
  | 'COPPER'
  | 'MANGANESE';

export interface NutrientDefinition {
  id: NutrientType;
  displayName: string;
  displayNameDe: string;
  shortCode: string;
  category: NutrientCategory;
  unit: NutrientUnit;
  defaultMaleRda: number;
  defaultFemaleRda: number;
  upperLimit: number | null;
  aliases: string[];
}

export interface NutrientProfile {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  micronutrients: Partial<Record<NutrientType, number>>;
  micronutrientNote?: string | null;
}

export type FoodSource = 'SEEDED' | 'CUSTOM' | 'OPEN_FOOD_FACTS';

export interface FoodItem {
  id: number;
  name: string;
  brand?: string | null;
  category: string;
  per100Unit: 'g' | 'ml' | string;
  defaultServingLabel: string;
  defaultServingGrams: number;
  barcode?: string | null;
  source: FoodSource;
  nutrientsPer100: NutrientProfile;
}

export type MealSlot = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export interface MealLogEntry {
  id: number;
  epochDay: number;
  loggedAtMillis: number;
  mealSlot: MealSlot;
  foodName: string;
  foodId?: number | null;
  gramsOrMl: number;
  unit: string;
  mixSummary?: string | null;
  photoUri?: string | null;
  nutrients: NutrientProfile;
}

export type BiologicalSex = 'MALE' | 'FEMALE';
export type ActivityLevel = 'SEDENTARY' | 'LIGHT' | 'MODERATE' | 'ACTIVE' | 'ATHLETE';
export type NutritionGoal = 'LOSE' | 'MAINTAIN' | 'GAIN';
export type ThemeMode = 'SYSTEM' | 'LIGHT' | 'DARK';
export type AppLanguage = 'ENGLISH' | 'GERMAN';
export type AiSpeedMode = 'FAST_FLASH' | 'ULTRA_FAST_LITE' | 'DEEP_HYDROGEN';

export interface UserProfile {
  name: string;
  age: number;
  weightKg: number;
  heightCm: number;
  biologicalSex: BiologicalSex;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
  themeMode: ThemeMode;
  language: AppLanguage;
  geminiApiKey: string;
  aiSpeedMode: AiSpeedMode;
  forceDemoVision: boolean;
  addActiveBurnToTarget?: boolean;
  showHealthCardOnToday?: boolean;
  onboardingCompleted: boolean;
}

export interface DailyTargets {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  micronutrientRdas: Partial<Record<NutrientType, number>>;
}

export type NutrientStatus = 'LOW' | 'OPTIMAL' | 'HIGH';

export interface MicronutrientIntake {
  type: NutrientType;
  consumed: number;
  rda: number;
  upperLimit: number | null;
  percentOfRda: number;
  status: NutrientStatus;
}

export interface DailyNutritionSummary {
  epochDay: number;
  entries: MealLogEntry[];
  totals: NutrientProfile;
  targets: DailyTargets;
  micronutrientStatuses: MicronutrientIntake[];
}

export interface NutrientArticle {
  type: NutrientType;
  tagline: string;
  whatItDoes: string;
  whyItMatters: string;
  absorptionEnhancers: string[];
  absorptionInhibitors: string[];
  absorptionTip: string;
  deficiencySigns: string[];
  excessNote: string;
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
  quizExplanation: string;
}

export interface NutrientProgress {
  type: NutrientType;
  isMastered: boolean;
  lastReviewedAtMillis: number;
}

export interface GenericFoodGroupDef {
  key: string;
  label: string;
  microsPer100: Partial<Record<NutrientType, number>>;
}

export interface ReferenceMicroProfile {
  id: string;
  displayName: string;
  categoryTags: string[];
  keywords: string[];
  microsPer100: Partial<Record<NutrientType, number>>;
}

export interface MealTemplateIngredientSpec {
  foodName: string;
  grams: number;
  optionalBooster: boolean;
}

export interface MealTemplateDef {
  id: string;
  title: string;
  subtitle: string;
  synergyNote: string;
  titleDe: string;
  subtitleDe: string;
  synergyNoteDe: string;
  slot: MealSlot;
  ingredients: MealTemplateIngredientSpec[];
}

export interface SuggestedMealIngredient {
  food: FoodItem;
  grams: number;
  nutrients: NutrientProfile;
}

export interface NutrientGapCoverage {
  type: NutrientType;
  addedAmount: number;
  percentOfRdaAdded: number;
  projectedPercentOfRda: number;
}

export interface CompleteMealSuggestion {
  id: string;
  title: string;
  subtitle: string;
  recommendedSlot: MealSlot;
  ingredients: SuggestedMealIngredient[];
  totalNutrients: NutrientProfile;
  coveredGaps: NutrientGapCoverage[];
  synergyNote: string;
  isAiGenerated?: boolean;
}

export interface MealSuggestionResult {
  missingNutrients: NutrientType[];
  avoidedHighNutrients: NutrientType[];
  suggestions: CompleteMealSuggestion[];
}

export type TrendWindow = 7 | 14 | 30;
export type DeficiencyRiskLevel = 'HIGH_RISK' | 'CHRONIC_DEFICIT' | 'WATCH' | 'HEALTHY' | 'INSUFFICIENT_DATA';
export type NutrientStorageProfile = 'WATER_SOLUBLE_DAILY' | 'MODERATE_STORE' | 'LONG_TERM_STORE';

export interface DailyNutrientPoint {
  epochDay: number;
  consumed: number;
  percentOfRda: number;
  isTrackedDay: boolean;
}

export interface NutrientTrendReport {
  type: NutrientType;
  storageProfile: NutrientStorageProfile;
  windowDays: number;
  trackedDays: number;
  daysBelowLow: number;
  longestLowStreak: number;
  rawAveragePercent: number;
  adjustedAveragePercent: number;
  riskLevel: DeficiencyRiskLevel;
  dailyPoints: DailyNutrientPoint[];
}

export interface LongTermNutritionReport {
  windowDays: TrendWindow;
  trackedDaysCount: number;
  hasEnoughData: boolean;
  nutrientReports: NutrientTrendReport[];
}

export interface DetectedMealItem {
  id: string;
  name: string;
  estimatedGrams: number;
  editedGrams: number;
  confidence: number;
  baseNutrients: NutrientProfile;
  included: boolean;
}

export interface MealVisionAnalysis {
  mealTitle: string;
  items: DetectedMealItem[];
  photoUri?: string | null;
  modelUsed: string;
  isDemo: boolean;
}

export interface DailyHealthActivity {
  epochDay: number;
  totalCaloriesBurnedKcal: number | null;
  activeCaloriesBurnedKcal: number | null;
  steps: number | null;
  exerciseMinutes: number | null;
  source?: string | null;
  updatedAtMillis?: number;
}

export type EnergyBalanceTone = 'ON_TRACK' | 'SLIGHT_DRIFT' | 'OFF_TARGET';

export interface DailyEnergyBalance {
  eatenKcal: number;
  burnedKcal: number | null;
  activeBurnKcal: number | null;
  isTotalBurn: boolean;
  netBalanceKcal: number | null;
  tone: EnergyBalanceTone;
}

export interface NutriLearnBackupPayload {
  schemaVersion: number;
  app: string;
  exportedAtMillis: number;
  profile: Omit<UserProfile, 'geminiApiKey'>;
  dailyTargets: DailyTargets;
  mealLogs: Array<Omit<MealLogEntry, 'id' | 'foodId' | 'photoUri'>>;
  customFoods: Array<Omit<FoodItem, 'id'>>;
  scannedProducts: Array<{
    barcode: string;
    name: string;
    brand?: string | null;
    per100Unit: string;
    defaultServingLabel: string;
    defaultServingGrams: number;
    nutrientsPer100: NutrientProfile;
    cachedAtMillis: number;
  }>;
  learningProgress: NutrientProgress[];
}
