import { describe, expect, it } from 'vitest';
import { ENCYCLOPEDIA_DE, ENCYCLOPEDIA_EN } from '../data/generated/encyclopedia';
import { CURATED_MEAL_TEMPLATES } from '../data/generated/mealTemplates';
import { NUTRIENT_DEFINITIONS } from '../data/generated/nutrients';
import { CATEGORIES_DE, FOOD_NAMES_DE, SEEDED_FOODS } from '../data/generated/seededFoods';
import { buildBackupJson, DEFAULT_USER_PROFILE, parseBackupJson } from '../data/db';
import { matchesBilingualQuery } from './i18n';
import {
  buildAppleHealthPushShortcutUrl,
  buildHealthNutritionPayload,
  computeEnergyBalance,
  effectiveCalorieTarget,
  parseHealthQueryParams,
} from './healthBalance';
import { analyzeLongTerm } from './longTermAnalyzer';
import { suggestCompleteMeals } from './mealSuggestionEngine';
import {
  aggregateDay,
  calculateCustomMix,
  calculateDailyTargets,
  defaultDailyTargets,
  MEAL_SLOT_DISPLAY_ORDER,
  mealSlotForHour,
  rescaleMealEntry,
} from './nutritionCalculator';
import {
  buildTextOnlyUserPrompt,
  buildVisionUserPrompt,
  CHEF_SYSTEM_PROMPT,
  extractInteractionOutputText,
  GEMINI_INTERACTIONS_URL,
  mergeDictatedText,
  MICRO_ESTIMATE_SYSTEM_PROMPT,
  parseMicroEstimateJson,
  parseMicrosRecord,
  resolveModelConfig,
  resolveNutrientAlias,
  TEXT_ONLY_SYSTEM_PROMPT,
  VISION_SYSTEM_PROMPT,
} from '../services/geminiApi';
import { mapOffResponseToFood } from '../services/openFoodFacts';
import {
  foodSyncKey,
  mealClientKey,
  planFoodSync,
  planLearningProgressSync,
  planMealSync,
  planProfileSync,
} from '../services/supabaseSync';
import type { FoodItem, MealLogEntry, NutrientProgress, NutrientType } from './types';

describe('NutriLearn iOS PWA Core Suite', () => {
  it('has complete 126 seeded foods, 24 EN/DE articles, and 100% German translations', () => {
    expect(NUTRIENT_DEFINITIONS).toHaveLength(24);
    for (const def of NUTRIENT_DEFINITIONS) {
      expect(def.displayNameDe.length, `Unexpected long DE label for ${def.id}: ${def.displayNameDe}`).toBeLessThan(35);
    }
    expect(NUTRIENT_DEFINITIONS.find((n) => n.id === 'VITAMIN_B12')!.displayNameDe).toBe('Vitamin B12 (Cobalamin)');
    expect(NUTRIENT_DEFINITIONS.find((n) => n.id === 'VITAMIN_D')!.displayNameDe).toBe('Vitamin D');
    expect(NUTRIENT_DEFINITIONS.find((n) => n.id === 'SODIUM')!.displayNameDe).toBe('Natrium');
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

  it('produces Android-compatible JSON backups without leaking Gemini API keys and imports Android schema cleanly', () => {
    const json = buildBackupJson({
      profile: { ...DEFAULT_USER_PROFILE, name: 'Matti', geminiApiKey: 'AIzaSecretDoNotLeak', language: 'GERMAN' },
      targets: defaultDailyTargets('MALE'),
      mealLogs: [],
      foods: [
        {
          id: 99,
          name: 'Bio Kokoswasser',
          brand: 'Alnatura',
          category: 'Scanned Products',
          per100Unit: 'ml',
          defaultServingLabel: '250 ml',
          defaultServingGrams: 250,
          barcode: '4008400999001',
          source: 'OPEN_FOOD_FACTS',
          nutrientsPer100: { kcal: 19, proteinG: 0, carbsG: 4.2, fatG: 0, fiberG: 0, micronutrients: { POTASSIUM: 250 } },
        },
      ],
      progress: {
        VITAMIN_D: { type: 'VITAMIN_D', isMastered: true, lastReviewedAtMillis: 1700000000000 },
      } as Record<NutrientType, NutrientProgress>,
    });
    expect(json).not.toContain('AIzaSecretDoNotLeak');
    // Export includes Android's `nutrientType` and `servingLabel` / `servingGrams` for Web -> Android compatibility
    expect(json).toContain('"nutrientType": "VITAMIN_D"');
    expect(json).toContain('"servingLabel": "250 ml"');
    expect(json).toContain('"servingGrams": 250');

    const parsed = parseBackupJson(json);
    expect(parsed.app).toBe('NutriLearn');
    expect(parsed.profile.language).toBe('GERMAN');
    expect(parsed.learningProgress).toHaveLength(1);
    expect(parsed.learningProgress[0].type).toBe('VITAMIN_D');

    // Exact Android-exported backup format (`nutrientType`, `servingLabel`/`servingGrams`, `BALANCED`, no `onboardingCompleted`)
    const androidBackupJson = JSON.stringify({
      app: 'NutriLearn',
      schemaVersion: 1,
      exportedAtMillis: 1700000000000,
      profile: {
        name: 'Matti',
        age: 26,
        biologicalSex: 'MALE',
        weightKg: 75,
        heightCm: 178,
        activityLevel: 'MODERATE',
        goal: 'MAINTAIN',
        themeMode: 'DARK',
        aiSpeedMode: 'BALANCED',
        language: 'GERMAN',
      },
      dailyTargets: defaultDailyTargets('MALE'),
      mealLogs: [],
      customFoods: [],
      scannedProducts: [
        {
          barcode: '4008400999001',
          name: 'Bio Kokoswasser',
          brand: 'Alnatura',
          servingLabel: '250 ml',
          servingGrams: 250,
          per100Unit: 'ml',
          source: 'OPEN_FOOD_FACTS',
          nutrientsPer100: { kcal: 19, proteinG: 0, carbsG: 4.2, fatG: 0, fiberG: 0, micronutrients: { POTASSIUM: 250 } },
          cachedAtMillis: 1700000000000,
        },
      ],
      learningProgress: [
        { nutrientType: 'VITAMIN_D', isMastered: true, lastReviewedAtMillis: 1700000000000 },
        { nutrientType: 'IRON', isMastered: false, lastReviewedAtMillis: null },
      ],
    });

    const fromAndroid = parseBackupJson(androidBackupJson);
    expect(fromAndroid.profile.onboardingCompleted).toBe(true);
    expect(fromAndroid.profile.aiSpeedMode).toBe('FAST_FLASH');
    expect(fromAndroid.scannedProducts[0].defaultServingLabel).toBe('250 ml');
    expect(fromAndroid.scannedProducts[0].defaultServingGrams).toBe(250);
    expect(fromAndroid.learningProgress).toEqual([
      { type: 'VITAMIN_D', isMastered: true, lastReviewedAtMillis: 1700000000000 },
      { type: 'IRON', isMastered: false, lastReviewedAtMillis: 0 },
    ]);
  });

  it('closes Stage A-D dead zones (protein bars, water-heavy soups, dried fruit without fiber) & sorts meal slots by hour', () => {
    const bar = mapOffResponseToFood('4008400888001', {
      status: 1,
      product: {
        product_name: 'ESN Designer Bar Hazelnut',
        nutriments: { 'energy-kcal_100g': 370, proteins_100g: 31, carbohydrates_100g: 28, fat_100g: 15, fiber_100g: 4 },
      },
    })!;
    expect(Object.keys(bar.nutrientsPer100.micronutrients).length).toBeGreaterThanOrEqual(10);

    const soup = mapOffResponseToFood('4008400888002', {
      status: 1,
      product: {
        product_name: 'Hausmacher Spezialität',
        ingredients: [
          { id: 'en:water', text: 'Wasser', percent_estimate: 78 },
          { id: 'en:tomatoes', text: 'Tomaten', percent_estimate: 18 },
        ],
        nutriments: { 'energy-kcal_100g': 45, proteins_100g: 1.2, carbohydrates_100g: 6.5, fat_100g: 1.2 },
      },
    })!;
    expect(soup.nutrientsPer100.micronutrients.POTASSIUM!).toBeGreaterThan(30);

    const dates = mapOffResponseToFood('4008400888003', {
      status: 1,
      product: {
        product_name_de: 'Bio Datteln entsteint',
        nutriments: { 'energy-kcal_100g': 310, proteins_100g: 1.4, carbohydrates_100g: 81, fat_100g: 0.4, fiber_100g: 0 },
      },
    })!;
    expect(dates.nutrientsPer100.micronutrients.POTASSIUM!).toBeGreaterThanOrEqual(500);

    const candy = mapOffResponseToFood('4008400888005', {
      status: 1,
      product: {
        product_name: 'Sweet Jelly Drops',
        nutriments: { 'energy-kcal_100g': 345, proteins_100g: 0.5, carbohydrates_100g: 85, fat_100g: 0.1, fiber_100g: 0 },
      },
    })!;
    expect(Object.keys(candy.nutrientsPer100.micronutrients)).toHaveLength(0);

    const parsedAi = parseMicroEstimateJson('{"micronutrients_per_100":{"potassium_mg":250,"magnesium_mg":25}}');
    expect(parsedAi.POTASSIUM).toBe(250);
    expect(parsedAi.MAGNESIUM).toBe(25);

    for (let h = 5; h <= 10; h++) expect(mealSlotForHour(h)).toBe('BREAKFAST');
    for (let h = 11; h <= 14; h++) expect(mealSlotForHour(h)).toBe('LUNCH');
    for (let h = 15; h <= 17; h++) expect(mealSlotForHour(h)).toBe('SNACK');
    for (let h = 18; h <= 21; h++) expect(mealSlotForHour(h)).toBe('DINNER');
    for (const h of [22, 23, 0, 1, 2, 3, 4]) expect(mealSlotForHour(h)).toBe('SNACK');
    expect(MEAL_SLOT_DISPLAY_ORDER).toEqual(['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER']);
  });

  it('builds photo-free EN/DE meal description prompts and merges dictated text cleanly', () => {
    expect(TEXT_ONLY_SYSTEM_PROMPT).toContain('no photo is attached');
    const en = buildTextOnlyUserPrompt('ENGLISH', '  Two scrambled eggs and sourdough toast  ');
    expect(en).toContain('User meal description:');
    expect(en).toContain('Two scrambled eggs and sourdough toast');
    expect(en).not.toContain('meal photo');

    const de = buildTextOnlyUserPrompt('GERMAN', 'Eine Schüssel rote Linsensuppe');
    expect(de).toContain('German (Deutsch)');
    expect(de).toContain('Eine Schüssel rote Linsensuppe');

    expect(mergeDictatedText('', '  Red lentil soup  ')).toBe('Red lentil soup');
    expect(mergeDictatedText('Red lentil soup', 'with two slices of bread')).toBe(
      'Red lentil soup with two slices of bread'
    );
    expect(mergeDictatedText('Red lentil soup ', 'and orange juice')).toBe('Red lentil soup and orange juice');
    expect(mergeDictatedText('Existing note', '   ')).toBe('Existing note');
  });

  it('merges cross-platform Android <-> Web Supabase sync meals, edits, tombstones, foods, mastery & keeps Gemini key private', () => {
    const uid = 'user-uuid-123';
    const localOnly: MealLogEntry = {
      id: 1,
      epochDay: 20100,
      loggedAtMillis: 1_000_000,
      mealSlot: 'BREAKFAST',
      foodName: 'Oats with Banana',
      gramsOrMl: 250,
      unit: 'g',
      nutrients: { kcal: 320, proteinG: 10, carbsG: 55, fatG: 6, fiberG: 8, micronutrients: {} },
    };
    const editedRemotelyLocal: MealLogEntry = {
      id: 2,
      epochDay: 20100,
      loggedAtMillis: 2_000_000,
      mealSlot: 'LUNCH',
      foodName: 'Salmon Bowl',
      gramsOrMl: 200,
      unit: 'g',
      photoUri: 'data:image/jpeg;base64,local',
      nutrients: { kcal: 450, proteinG: 35, carbsG: 30, fatG: 20, fiberG: 4, micronutrients: {} },
    };
    const deletedRemotelyLocal: MealLogEntry = {
      id: 3,
      epochDay: 20100,
      loggedAtMillis: 3_000_000,
      mealSlot: 'SNACK',
      foodName: 'Old Cookie',
      gramsOrMl: 40,
      unit: 'g',
      nutrients: { kcal: 190, proteinG: 2, carbsG: 25, fatG: 9, fiberG: 1, micronutrients: {} },
    };

    const mealPlan = planMealSync({
      userId: uid,
      localMeals: [localOnly, editedRemotelyLocal, deletedRemotelyLocal],
      remoteMeals: [
        {
          user_id: uid,
          client_key: mealClientKey(20100, 4_000_000),
          epoch_day: 20100,
          logged_at_millis: 4_000_000,
          meal_slot: 'DINNER',
          food_name: 'Lentil Soup',
          grams_or_ml: 350,
          unit: 'g',
          mix_summary: null,
          nutrients_json: { kcal: 290, proteinG: 17, carbsG: 42, fatG: 5, fiberG: 11, micronutrients: {} },
          updated_at_millis: 4_000_000,
          deleted_at_millis: null,
        },
        {
          user_id: uid,
          client_key: mealClientKey(20100, 2_000_000),
          epoch_day: 20100,
          logged_at_millis: 2_000_000,
          meal_slot: 'DINNER',
          food_name: 'Salmon Bowl',
          grams_or_ml: 300,
          unit: 'g',
          mix_summary: null,
          nutrients_json: { kcal: 675, proteinG: 52, carbsG: 45, fatG: 30, fiberG: 6, micronutrients: {} },
          updated_at_millis: 5_000_000,
          deleted_at_millis: null,
        },
        {
          user_id: uid,
          client_key: mealClientKey(20100, 3_000_000),
          epoch_day: 20100,
          logged_at_millis: 3_000_000,
          meal_slot: 'SNACK',
          food_name: 'Old Cookie',
          grams_or_ml: 40,
          unit: 'g',
          mix_summary: null,
          nutrients_json: { kcal: 190, proteinG: 2, carbsG: 25, fatG: 9, fiberG: 1, micronutrients: {} },
          updated_at_millis: 6_000_000,
          deleted_at_millis: 6_000_000,
        },
        {
          user_id: uid,
          client_key: mealClientKey(20100, 5_000_000),
          epoch_day: 20100,
          logged_at_millis: 5_000_000,
          meal_slot: 'SNACK',
          food_name: 'Deleted Locally Apple',
          grams_or_ml: 150,
          unit: 'g',
          mix_summary: null,
          nutrients_json: { kcal: 78, proteinG: 0.4, carbsG: 21, fatG: 0.3, fiberG: 3.6, micronutrients: {} },
          updated_at_millis: 5_000_000,
          deleted_at_millis: null,
        },
      ],
      localEditTimestamps: {},
      localDeleteTombstones: { [mealClientKey(20100, 5_000_000)]: 7_000_000 },
    });

    expect(mealPlan.toInsertLocally.map((m) => m.foodName)).toEqual(['Lentil Soup']);
    expect(mealPlan.toUpdateLocally).toHaveLength(1);
    expect(mealPlan.toUpdateLocally[0].gramsOrMl).toBe(300);
    expect(mealPlan.toUpdateLocally[0].photoUri).toBe('data:image/jpeg;base64,local');
    expect(mealPlan.toDeleteLocalIds).toEqual([3]);
    expect(mealPlan.toPushRemotely.find((r) => r.client_key === mealClientKey(20100, 1_000_000))?.deleted_at_millis).toBeNull();
    expect(mealPlan.toPushRemotely.find((r) => r.client_key === mealClientKey(20100, 5_000_000))?.deleted_at_millis).toBe(
      7_000_000
    );

    const foodPlan = planFoodSync({
      userId: uid,
      localFoods: [
        { ...SEEDED_FOODS[0], id: 1 },
        {
          id: 2,
          name: 'Bio Kokoswasser',
          category: 'Scanned Products',
          per100Unit: 'ml',
          defaultServingLabel: '250 ml',
          defaultServingGrams: 250,
          barcode: '4008400999001',
          source: 'OPEN_FOOD_FACTS',
          nutrientsPer100: { kcal: 19, proteinG: 0, carbsG: 4.2, fatG: 0, fiberG: 0, micronutrients: {} },
        },
      ],
      remoteFoods: [],
      nowMillis: 2000,
    });
    expect(foodPlan.toPushRemotely.map((f) => f.food_key)).toEqual([
      foodSyncKey({ barcode: '4008400999001', source: 'OPEN_FOOD_FACTS', name: 'Bio Kokoswasser' }),
    ]);

    const progressPlan = planLearningProgressSync({
      userId: uid,
      localProgress: {
        VITAMIN_D: { type: 'VITAMIN_D', isMastered: true, lastReviewedAtMillis: 500 },
      } as Record<NutrientType, NutrientProgress>,
      remoteProgress: [{ user_id: uid, nutrient_type: 'IRON', is_mastered: true, last_reviewed_at_millis: 900 }],
    });
    expect(progressPlan.toUpsertLocally.some((p) => p.type === 'IRON' && p.isMastered)).toBe(true);
    expect(progressPlan.toPushRemotely.some((p) => p.nutrient_type === 'VITAMIN_D' && p.is_mastered)).toBe(true);

    const profilePush = planProfileSync({
      userId: uid,
      localProfile: { ...DEFAULT_USER_PROFILE, name: 'Matti', geminiApiKey: 'AIzaSecretLocalKey123' },
      localTargets: defaultDailyTargets('MALE'),
      localProfileUpdatedAtMillis: 1000,
      remoteProfile: null,
      nowMillis: 1000,
    });
    expect(JSON.stringify(profilePush.pushToRemote)).not.toContain('AIzaSecretLocalKey123');
    expect(profilePush.pushToRemote?.profile_json.aiSpeedMode).toBe('BALANCED');

    const profilePull = planProfileSync({
      userId: uid,
      localProfile: { ...DEFAULT_USER_PROFILE, name: 'Old', geminiApiKey: 'AIzaSecretLocalKey123' },
      localTargets: defaultDailyTargets('MALE'),
      localProfileUpdatedAtMillis: 1000,
      remoteProfile: {
        user_id: uid,
        profile_json: { name: 'Matti Android', language: 'GERMAN', aiSpeedMode: 'ULTRA_FAST' },
        targets_json: { ...defaultDailyTargets('MALE'), kcal: 2700 },
        updated_at_millis: 5000,
      },
      nowMillis: 6000,
    });
    expect(profilePull.applyRemoteProfile?.name).toBe('Matti Android');
    expect(profilePull.applyRemoteProfile?.geminiApiKey).toBe('AIzaSecretLocalKey123');
    expect(profilePull.applyRemoteProfile?.aiSpeedMode).toBe('ULTRA_FAST_LITE');
    expect(profilePull.applyRemoteTargets?.kcal).toBe(2700);
  });

  it('parses universal Apple Health / Mi Fitness / Google Fit URL params and computes comparison-only energy balance', () => {
    const parsedApple = parseHealthQueryParams(
      '?hc_active=480&hc_resting=1780&hc_steps=8420&hc_workout=45&hc_source=Apple%20Health&hc_day=2026-12-10',
      20000
    )!;
    expect(parsedApple).not.toBeNull();
    expect(parsedApple.totalCaloriesBurnedKcal).toBe(2260);
    expect(parsedApple.activeCaloriesBurnedKcal).toBe(480);
    expect(parsedApple.steps).toBe(8420);
    expect(parsedApple.exerciseMinutes).toBe(45);
    expect(parsedApple.source).toBe('Apple Health');

    const parsedMiFitness = parseHealthQueryParams('?hc_active=520&hc_steps=7100&hc_source=Mi+Fitness', 20100)!;
    expect(parsedMiFitness.totalCaloriesBurnedKcal).toBeNull();
    expect(parsedMiFitness.activeCaloriesBurnedKcal).toBe(520);
    expect(parsedMiFitness.source).toBe('Mi Fitness');

    const loseBalance = computeEnergyBalance(1860, parsedApple, 'LOSE');
    expect(loseBalance.isTotalBurn).toBe(true);
    expect(loseBalance.netBalanceKcal).toBe(-400);
    expect(loseBalance.tone).toBe('ON_TRACK');

    const activeOnlyBalance = computeEnergyBalance(1800, parsedMiFitness, 'MAINTAIN');
    expect(activeOnlyBalance.isTotalBurn).toBe(false);
    expect(activeOnlyBalance.burnedKcal).toBe(520);

    expect(effectiveCalorieTarget(2100, parsedApple, false)).toBe(2100);
    expect(effectiveCalorieTarget(2100, parsedApple, true)).toBe(2580);

    const payload = buildHealthNutritionPayload(
      { kcal: 1850.4, proteinG: 120.2, carbsG: 210.6, fatG: 62.1, fiberG: 28.4, micronutrients: {} },
      20797
    );
    expect(payload.kcal).toBe(1850);
    expect(payload.proteinG).toBe(120.2);
    expect(buildAppleHealthPushShortcutUrl({ kcal: 1850, proteinG: 120, carbsG: 210, fatG: 62, fiberG: 28, micronutrients: {} }, 20797)).toContain(
      'shortcuts://run-shortcut?name=NutriLearn%20Log%20to%20Health'
    );
  });

  it('recognizes Vitamin K2 across OpenFoodFacts, Gemini aliases/prompts, and K2-rich seeded foods', () => {
    // 1. Standalone vitamin-k2_100g (75 mcg = 0.000075 g)
    const k2Only = mapOffResponseToFood('4009999000001', {
      status: 1,
      product: {
        product_name: 'Vitamin D3 + K2 Drops',
        serving_size: '100 ml',
        nutriments: { 'energy-kcal_100g': 820, 'vitamin-k2_100g': 0.000075 },
      },
    })!;
    expect(k2Only.nutrientsPer100.micronutrients.VITAMIN_K!).toBeCloseTo(75, 1);

    // 2. K1 + MK-7 combined even when vitamin-k only copied K1 (10 + 45 = 55 mcg)
    const k1PlusK2 = mapOffResponseToFood('4009999000002', {
      status: 1,
      product: {
        product_name: 'Aged Farmhouse Gouda',
        serving_size: '30 g',
        nutriments: {
          'energy-kcal_100g': 356,
          'vitamin-k_100g': 0.00001,
          'vitamin-k1_100g': 0.00001,
          'menaquinone-7_100g': 0.000045,
        },
      },
    })!;
    expect(k1PlusK2.nutrientsPer100.micronutrients.VITAMIN_K!).toBeCloseTo(55, 1);

    // 3. No double-counting when total vitamin-k already equals K1 + K2 (55 mcg)
    const noDupTotal = mapOffResponseToFood('4009999000003', {
      status: 1,
      product: {
        product_name: 'Fortified K1+K2 Cheese',
        serving_size: '30 g',
        nutriments: {
          'energy-kcal_100g': 350,
          'vitamin-k_100g': 0.000055,
          'vitamin-k1_100g': 0.00001,
          'vitamin-k2_100g': 0.000045,
        },
      },
    })!;
    expect(noDupTotal.nutrientsPer100.micronutrients.VITAMIN_K!).toBeCloseTo(55, 1);

    // 4. No double-counting when supplement lists vitamin-k == mk-7 (100 mcg)
    const noDupSupp = mapOffResponseToFood('4009999000004', {
      status: 1,
      product: {
        product_name: 'MK-7 Fortified Oil',
        serving_size: '10 ml',
        nutriments: {
          'energy-kcal_100g': 880,
          'vitamin-k_100g': 0.0001,
          'mk-7_100g': 0.0001,
        },
      },
    })!;
    expect(noDupSupp.nutrientsPer100.micronutrients.VITAMIN_K!).toBeCloseTo(100, 1);

    // 5. Scanned Natto enriches high Vitamin K2 via reference profile
    const natto = mapOffResponseToFood('4900000000005', {
      status: 1,
      product: {
        product_name: 'Organic Natto Fermented Soybeans',
        categories_tags: ['en:natto'],
        serving_size: '50 g',
        nutriments: { 'energy-kcal_100g': 212, proteins_100g: 17.7, carbohydrates_100g: 14.4, fat_100g: 11.0 },
      },
    })!;
    expect(natto.nutrientsPer100.micronutrients.VITAMIN_K!).toBeGreaterThanOrEqual(500);

    // 6. Alias resolution + summing K1 + K2 in Gemini parsers + K2 in prompts
    for (const alias of ['vitamin_k_mcg', 'vitamin_k1_mcg', 'vitamin_k2_mcg', 'menaquinone-7', 'mk7_mcg', 'mk-4', 'phylloquinone']) {
      expect(resolveNutrientAlias(alias), `Expected ${alias} -> VITAMIN_K`).toBe('VITAMIN_K');
    }
    expect(VISION_SYSTEM_PROMPT).toContain('Vitamin K2');
    expect(TEXT_ONLY_SYSTEM_PROMPT).toContain('Vitamin K2');
    expect(MICRO_ESTIMATE_SYSTEM_PROMPT).toContain('Vitamin K2');
    expect(CHEF_SYSTEM_PROMPT).toContain('Vitamin K2');

    expect(parseMicrosRecord({ vitamin_k1_mcg: 3, vitamin_k2_mcg: 31 }).VITAMIN_K).toBeCloseTo(34, 2);
    expect(parseMicroEstimateJson('{"micronutrients_per_100":{"vitamin_k1_mcg":7,"mk4_mcg":14}}').VITAMIN_K).toBeCloseTo(21, 2);

    // 7. Seeded K2-rich foods reflect realistic total K1 + K2 values
    const vitK = (name: string) => SEEDED_FOODS.find((f) => f.name === name)!.nutrientsPer100.micronutrients.VITAMIN_K ?? 0;
    expect(vitK('Eggs (Whole, Boiled)')).toBeGreaterThanOrEqual(10);
    expect(vitK('Egg Yolks (Soft-Boiled)')).toBeGreaterThanOrEqual(25);
    expect(vitK('Aged Cheddar Cheese')).toBeGreaterThanOrEqual(25);
    expect(vitK('Gouda Cheese')).toBeGreaterThanOrEqual(50);
    expect(vitK('Chicken Thighs (Skin-On, Cooked)')).toBeGreaterThanOrEqual(25);
    expect(vitK('Grass-Fed Butter')).toBeGreaterThanOrEqual(18);
    expect(vitK('Pork Chop (Boneless, Cooked)')).toBeGreaterThanOrEqual(7);
    expect(vitK('Beef Liver (Pan-Seared)')).toBeGreaterThanOrEqual(12);
    expect(vitK('Sauerkraut (Fermented Cabbage)')).toBeGreaterThanOrEqual(16);
  });
});
