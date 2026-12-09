import { describe, expect, it } from 'vitest';
import { ENCYCLOPEDIA_DE, ENCYCLOPEDIA_EN } from '../data/generated/encyclopedia';
import { CURATED_MEAL_TEMPLATES } from '../data/generated/mealTemplates';
import { NUTRIENT_DEFINITIONS } from '../data/generated/nutrients';
import { CATEGORIES_DE, FOOD_NAMES_DE, SEEDED_FOODS } from '../data/generated/seededFoods';
import { buildBackupJson, DEFAULT_USER_PROFILE, parseBackupJson } from '../data/db';
import { matchesBilingualQuery } from './i18n';
import { analyzeLongTerm } from './longTermAnalyzer';
import { suggestCompleteMeals } from './mealSuggestionEngine';
import {
  aggregateDay,
  calculateCustomMix,
  calculateDailyTargets,
  defaultDailyTargets,
  rescaleMealEntry,
} from './nutritionCalculator';
import {
  buildVisionUserPrompt,
  extractInteractionOutputText,
  GEMINI_INTERACTIONS_URL,
  resolveModelConfig,
} from '../services/geminiApi';
import { mapOffResponseToFood } from '../services/openFoodFacts';
import type { FoodItem, MealLogEntry, NutrientProgress, NutrientType } from './types';

describe('NutriLearn iOS PWA Core Suite', () => {
  it('has complete 126 seeded foods, 24 EN/DE articles, and 100% German translations', () => {
    expect(NUTRIENT_DEFINITIONS).toHaveLength(24);
    expect(SEEDED_FOODS).toHaveLength(126);
    expect(ENCYCLOPEDIA_EN).toHaveLength(24);
    expect(ENCYCLOPEDIA_DE).toHaveLength(24);
    expect(CURATED_MEAL_TEMPLATES).toHaveLength(15);

    for (const food of SEEDED_FOODS) {
      expect(FOOD_NAMES_DE[food.name], `Missing DE name for ${food.name}`).toBeTruthy();
      expect(CATEGORIES_DE[food.category], `Missing DE category for ${food.category}`).toBeTruthy();
    }

    const coconutWater = SEEDED_FOODS.find((f) => f.name === 'Coconut Water (100% Pure)')!;
    expect(coconutWater).toBeDefined();
    expect(matchesBilingualQuery({ ...coconutWater, id: 1 }, 'kokoswasser')).toBe(true);
    expect(matchesBilingualQuery({ ...coconutWater, id: 1 }, 'getränke')).toBe(true);
  });

  it('rescales logged meal entries proportionally and calculates custom mixes with added salt', () => {
    const entry: MealLogEntry = {
      id: 10,
      epochDay: 20100,
      loggedAtMillis: 1700000000000,
      mealSlot: 'LUNCH',
      foodName: 'Atlantic Salmon (Baked)',
      gramsOrMl: 150,
      unit: 'g',
      nutrients: {
        kcal: 300,
        proteinG: 30,
        carbsG: 0,
        fatG: 18,
        fiberG: 0,
        micronutrients: { VITAMIN_D: 18, SELENIUM: 60 },
      },
    };
    const doubled = rescaleMealEntry(entry, 300, 'DINNER', 'Grilled Salmon');
    expect(doubled.mealSlot).toBe('DINNER');
    expect(doubled.foodName).toBe('Grilled Salmon');
    expect(doubled.nutrients.kcal).toBeCloseTo(600, 1);
    expect(doubled.nutrients.micronutrients.VITAMIN_D).toBeCloseTo(36, 1);

    const yogurt: FoodItem = { ...SEEDED_FOODS.find((f) => f.name === 'Whole Milk Yogurt 3.5%')!, id: 1 };
    const mix = calculateCustomMix(yogurt, 1000, 60, 4);
    expect(mix.baseIngredientGrams).toBeCloseTo(600, 1);
    expect(mix.waterMl).toBeCloseTo(400, 1);
    expect(mix.nutrients.micronutrients.SODIUM!).toBeGreaterThan(1550);
  });

  it('enriches coconut water, juices, and almond milk while never fabricating soda/water vitamins', () => {
    const coconutWater = mapOffResponseToFood('4008400999001', {
      status: 1,
      product: {
        product_name_de: 'Bio Kokoswasser 100%',
        nutrition_data_per: '100ml',
        categories_tags: ['en:beverages', 'en:waters', 'en:coconut-waters'],
        nutriments: { 'energy-kcal_100g': 19, proteins_100g: 0, carbohydrates_100g: 4.2, fat_100g: 0 },
      },
    })!;
    expect(coconutWater.nutrientsPer100.micronutrients.POTASSIUM!).toBeGreaterThanOrEqual(200);
    expect(coconutWater.nutrientsPer100.micronutrients.MAGNESIUM!).toBeGreaterThanOrEqual(20);

    const cola = mapOffResponseToFood('5449000000996', {
      status: 1,
      product: {
        product_name: 'Sparkling Cola',
        nutrition_data_per: '100ml',
        nutriments: { 'energy-kcal_100g': 42, proteins_100g: 0, carbohydrates_100g: 10.6, fat_100g: 0 },
      },
    })!;
    expect(Object.keys(cola.nutrientsPer100.micronutrients)).toHaveLength(0);

    const mineralWater = mapOffResponseToFood('4008400999006', {
      status: 1,
      product: {
        product_name: 'Gerolsteiner Sprudel',
        nutrition_data_per: '100ml',
        categories_tags: ['en:mineral-waters'],
        nutriments: { 'energy-kcal_100g': 0, calcium_100g: 0.0348 },
      },
    })!;
    expect(mineralWater.nutrientsPer100.micronutrients.CALCIUM!).toBeCloseTo(34.8, 1);
    expect(mineralWater.nutrientsPer100.micronutrients.VITAMIN_C).toBeUndefined();
  });

  it('uses Interactions API v1 with modern Gemini 3.5 / 4 models and injects photo context', () => {
    expect(GEMINI_INTERACTIONS_URL).toContain('/v1/interactions');
    expect(resolveModelConfig('ULTRA_FAST_LITE')).toEqual({ model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' });
    expect(resolveModelConfig('FAST_FLASH')).toEqual({ model: 'gemini-4-hydrogen', thinkingLevel: 'low' });
    expect(resolveModelConfig('BALANCED')).toEqual({ model: 'gemini-4-hydrogen', thinkingLevel: 'low' });

    const extracted = extractInteractionOutputText({
      steps: [{ type: 'model_output', content: [{ type: 'text', text: '{"meals":[]}' }] }],
    });
    expect(extracted).toBe('{"meals":[]}');

    expect(buildVisionUserPrompt('ENGLISH', '   ')).not.toContain('User-provided meal context');
    const en = buildVisionUserPrompt('ENGLISH', 'This is red lentil soup');
    expect(en).toContain('User-provided meal context');
    expect(en).toContain('This is red lentil soup');
    const de = buildVisionUserPrompt('GERMAN', 'Das ist Linsensuppe');
    expect(de).toContain('German (Deutsch)');
    expect(de).toContain('Das ist Linsensuppe');
  });

  it('analyzes 14-day chronic deficiency risks and generates German meal suggestions', () => {
    const targets = calculateDailyTargets(DEFAULT_USER_PROFILE);
    const logs: MealLogEntry[] = Array.from({ length: 6 }, (_, i) => ({
      id: i + 1,
      epochDay: 20100 - i,
      loggedAtMillis: 1700000000000 + i,
      mealSlot: 'DINNER',
      foodName: 'Test Meal',
      gramsOrMl: 400,
      unit: 'g',
      nutrients: {
        kcal: 1800,
        proteinG: 100,
        carbsG: 200,
        fatG: 60,
        fiberG: 25,
        micronutrients: { VITAMIN_C: 110, VITAMIN_D: 1.0 },
      },
    }));
    const report = analyzeLongTerm(logs, targets, 20100, 14);
    expect(report.hasEnoughData).toBe(true);
    expect(report.nutrientReports.find((r) => r.type === 'VITAMIN_D')!.riskLevel).toBe('HIGH_RISK');
    expect(report.nutrientReports.find((r) => r.type === 'VITAMIN_C')!.riskLevel).toBe('HEALTHY');

    const foodsWithIds: FoodItem[] = SEEDED_FOODS.map((f, i) => ({ ...f, id: i + 1 }));
    const summary = aggregateDay(20100, [], defaultDailyTargets('MALE'));
    const sug = suggestCompleteMeals(summary, foodsWithIds, 4, ['VITAMIN_D'], 'GERMAN');
    expect(sug.suggestions.length).toBeGreaterThanOrEqual(3);
  });

  it('produces Android-compatible JSON backups without leaking Gemini API keys', () => {
    const json = buildBackupJson({
      profile: { ...DEFAULT_USER_PROFILE, name: 'Matti', geminiApiKey: 'AIzaSecretDoNotLeak', language: 'GERMAN' },
      targets: defaultDailyTargets('MALE'),
      mealLogs: [],
      foods: [],
      progress: {} as Record<NutrientType, NutrientProgress>,
    });
    expect(json).not.toContain('AIzaSecretDoNotLeak');
    const parsed = parseBackupJson(json);
    expect(parsed.app).toBe('NutriLearn');
    expect(parsed.profile.language).toBe('GERMAN');
  });
});
