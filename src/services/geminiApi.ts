import { NUTRIENT_DEFINITIONS } from '../data/generated/nutrients';
import { NUTRIENT_BY_ID } from '../domain/i18n';
import { addProfiles, amountOf, emptyProfile, rdaFor } from '../domain/nutritionCalculator';
import type {
  AiSpeedMode,
  AppLanguage,
  CompleteMealSuggestion,
  DailyNutritionSummary,
  DetectedMealItem,
  FoodItem,
  MealSlot,
  MealVisionAnalysis,
  NutrientProfile,
  NutrientType,
} from '../domain/types';

export const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';

export function resolveModelConfig(speedMode: AiSpeedMode | string): { model: string; thinkingLevel: string } {
  switch (speedMode) {
    case 'ULTRA_FAST_LITE':
    case 'ULTRA_FAST':
      return { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' };
    case 'DEEP_HYDROGEN':
      return { model: 'gemini-4-hydrogen', thinkingLevel: 'medium' };
    case 'FAST_FLASH':
    case 'BALANCED':
    default:
      return { model: 'gemini-4-hydrogen', thinkingLevel: 'low' };
  }
}

const ALIAS_TO_NUTRIENT: Record<string, NutrientType> = {};
for (const def of NUTRIENT_DEFINITIONS) {
  ALIAS_TO_NUTRIENT[def.id.toLowerCase()] = def.id;
  for (const alias of def.aliases) {
    ALIAS_TO_NUTRIENT[alias.toLowerCase()] = def.id;
  }
}

export function resolveNutrientAlias(rawKey: string): NutrientType | undefined {
  const normalized = rawKey.trim().toLowerCase().replace(/[-\s]+/g, '_');
  return ALIAS_TO_NUTRIENT[normalized];
}

const CANONICAL_MICRONUTRIENTS_SCHEMA = {
  type: 'object',
  properties: Object.fromEntries(
    NUTRIENT_DEFINITIONS.map((def) => [def.aliases[0], { type: 'number' }])
  ),
};

const MEAL_VISION_SCHEMA = {
  type: 'object',
  properties: {
    meal_title: { type: 'string' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          estimated_grams: { type: 'number' },
          confidence: { type: 'number' },
          kcal: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
          fiber_g: { type: 'number' },
          key_micronutrients: CANONICAL_MICRONUTRIENTS_SCHEMA,
        },
        required: [
          'name',
          'estimated_grams',
          'confidence',
          'kcal',
          'protein_g',
          'carbs_g',
          'fat_g',
          'key_micronutrients',
        ],
      },
    },
  },
  required: ['meal_title', 'items'],
};

const AI_CHEF_SCHEMA = {
  type: 'object',
  properties: {
    meals: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          synergy_note: { type: 'string' },
          ingredients: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                grams: { type: 'number' },
                kcal: { type: 'number' },
                protein_g: { type: 'number' },
                carbs_g: { type: 'number' },
                fat_g: { type: 'number' },
                fiber_g: { type: 'number' },
                key_micronutrients: CANONICAL_MICRONUTRIENTS_SCHEMA,
              },
              required: [
                'name',
                'grams',
                'kcal',
                'protein_g',
                'carbs_g',
                'fat_g',
                'key_micronutrients',
              ],
            },
          },
        },
        required: ['title', 'subtitle', 'synergy_note', 'ingredients'],
      },
    },
  },
  required: ['meals'],
};

const MICRO_ESTIMATE_SCHEMA = {
  type: 'object',
  properties: {
    micronutrients_per_100: CANONICAL_MICRONUTRIENTS_SCHEMA,
  },
  required: ['micronutrients_per_100'],
};

export const MICRO_ESTIMATE_SYSTEM_PROMPT = `You are a clinical nutritionist using USDA and German BLS food composition databases.
Given a packaged food or drink's name, brand, macros per 100g/100ml, and optional ingredients, estimate realistic micronutrients per 100g/100ml in valid JSON matching the schema.
For vitamin_k_mcg, always include BOTH Vitamin K1 (phylloquinone in plant foods/oils) AND Vitamin K2 (menaquinones MK-4 through MK-10 in eggs, aged/soft cheeses, butter, dark poultry, meat, liver, natto, fermented dairy/sauerkraut, or K2-fortified products).
Return an empty micronutrients_per_100 object ONLY if the product genuinely contains negligible micronutrients (such as pure white sugar, plain water, diet soda, or cola).
Never invent absurdly high values; stay realistic for a 100g/100ml serving. Do not include markdown fences or prose.`;

export function parseMicroEstimateJson(rawJson: string): Partial<Record<NutrientType, number>> {
  const cleaned = rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned) as { micronutrients_per_100?: Record<string, unknown> };
  const raw = parsed.micronutrients_per_100 ?? {};
  const result: Partial<Record<NutrientType, number>> = {};
  for (const [k, v] of Object.entries(raw)) {
    const type = resolveNutrientAlias(k);
    const num = typeof v === 'number' ? v : Number(v);
    if (type && Number.isFinite(num) && num > 0) {
      const maxSane = NUTRIENT_BY_ID[type].defaultMaleRda * 15;
      const combined = (result[type] ?? 0) + num;
      result[type] = Math.min(combined, maxSane);
    }
  }
  return result;
}

export async function estimateMicronutrientsWithGemini(params: {
  food: Omit<FoodItem, 'id'> | FoodItem;
  apiKey: string;
  ingredientsHint?: string | null;
}): Promise<Partial<Record<NutrientType, number>>> {
  const key = params.apiKey.trim();
  if (!key) throw new Error('Add a free Gemini API key in Profile to use AI estimation.');
  const n = params.food.nutrientsPer100;
  const prompt = [
    `Estimate realistic micronutrients per 100${params.food.per100Unit} for this scanned product:`,
    `Name: ${params.food.name}`,
    params.food.brand ? `Brand: ${params.food.brand}` : null,
    `Macros per 100${params.food.per100Unit}: ${Math.round(n.kcal)} kcal, Protein ${n.proteinG}g, Carbs ${n.carbsG}g, Fat ${n.fatG}g, Fiber ${n.fiberG}g`,
    params.ingredientsHint ? `Ingredients: ${params.ingredientsHint.slice(0, 400)}` : null,
    `Provide all meaningful vitamins, minerals, and trace elements present in realistic amounts per 100${params.food.per100Unit}.`,
  ]
    .filter(Boolean)
    .join('\n');

  const { rawText } = await callGeminiInteractions({
    apiKey: key,
    speedMode: 'ULTRA_FAST_LITE',
    systemInstruction: MICRO_ESTIMATE_SYSTEM_PROMPT,
    content: [{ type: 'text', text: prompt }],
    schema: MICRO_ESTIMATE_SCHEMA,
  });
  return parseMicroEstimateJson(rawText);
}

export function buildVisionUserPrompt(language: AppLanguage, userContext = ''): string {
  const cleaned = userContext.trim();
  const base =
    language === 'GERMAN'
      ? 'Identify each food item in this meal photo with realistic grams, macros, and top 5-8 key micronutrients. Write meal_title and every item name in natural German (Deutsch), while keeping all JSON keys and key_micronutrients keys in exact English schema format.'
      : 'Identify each food item in this meal photo with realistic grams, macros, and top 5-8 key micronutrients.';
  if (!cleaned) return base;
  return `${base}\n\nUser-provided meal context: "${cleaned}"\nUse this description as authoritative context to accurately identify visually ambiguous, blended, or hidden ingredients (such as soup bases, legumes, smoothies, sauces, milk types, or cooking oils) while estimating portion grams from the photo.`;
}

export function buildTextOnlyUserPrompt(language: AppLanguage, mealDescription: string): string {
  const cleaned = mealDescription.trim();
  const instruction =
    language === 'GERMAN'
      ? 'Estimate each food item and drink described in this meal with realistic grams, macros, and top 5-8 key micronutrients. Write meal_title and every item name in natural German (Deutsch), while keeping all JSON keys and key_micronutrients keys in exact English schema format.'
      : 'Estimate each food item and drink described in this meal with realistic grams, macros, and top 5-8 key micronutrients.';
  return `${instruction}\n\nUser meal description: "${cleaned}"`;
}

export function mergeDictatedText(existing: string, spoken: string): string {
  const cleanedSpoken = spoken.trim();
  if (!cleanedSpoken) return existing;
  if (!existing.trim()) return cleanedSpoken;
  return /\s$/.test(existing) ? `${existing}${cleanedSpoken}` : `${existing} ${cleanedSpoken}`;
}

export const VISION_SYSTEM_PROMPT = `You are a clinical nutritionist and food-vision analyst.
Inspect the meal photo carefully and return ONLY valid JSON matching the schema.
If the user provides an optional description or context note (e.g. naming a soup, stew, smoothie, sauce, milk type, or cooking oil), treat it as authoritative guidance for identifying visually ambiguous or blended ingredients while still estimating realistic portion sizes from the photo.
Use canonical micronutrient keys: vitamin_a_mcg, vitamin_b1_mg, vitamin_b2_mg, vitamin_b3_mg, vitamin_b5_mg, vitamin_b6_mg, vitamin_b7_mcg, vitamin_b9_mcg, vitamin_b12_mcg, vitamin_c_mg, vitamin_d_mcg, vitamin_e_mg, vitamin_k_mcg, calcium_mg, phosphorus_mg, potassium_mg, sodium_mg, magnesium_mg, iron_mg, zinc_mg, iodine_mcg, selenium_mcg, copper_mg, manganese_mg.
For vitamin_k_mcg, always include BOTH Vitamin K1 (phylloquinone in leafy greens, vegetables, and plant oils) AND Vitamin K2 (menaquinones MK-4 through MK-10 in eggs, aged/soft cheeses, butter, dark poultry, beef, pork, liver, natto, and fermented dairy/sauerkraut).
Do not wrap JSON in markdown fences or include prose.`;

export const TEXT_ONLY_SYSTEM_PROMPT = `You are a clinical nutritionist and dietary intake analyst.
The user will describe a meal or drink in natural or spoken/dictated text (no photo is attached). Return ONLY valid JSON matching the schema.
Parse conversational or voice-dictated descriptions gracefully (ignoring filler words and speech-to-text quirks).
Honor any explicit quantities or weights (e.g. "250g", "2 eggs", "300 ml"). When quantities are qualitative or omitted (e.g. "a bowl", "a handful", "a slice", "a large latte"), infer realistic standard adult serving weights in grams.
Break composite meals (e.g. lentil soup, chicken curry with rice, pasta bolognese, smoothies, Döner Kebab) into recognizable individual ingredients or logical components with realistic cooked/prepared gram estimates, confidence scores (0.0 to 1.0), macros (kcal, protein_g, carbs_g, fat_g, fiber_g), and 5-8+ key_micronutrients per item using canonical keys: vitamin_a_mcg, vitamin_b1_mg, vitamin_b2_mg, vitamin_b3_mg, vitamin_b5_mg, vitamin_b6_mg, vitamin_b7_mcg, vitamin_b9_mcg, vitamin_b12_mcg, vitamin_c_mg, vitamin_d_mcg, vitamin_e_mg, vitamin_k_mcg, calcium_mg, phosphorus_mg, potassium_mg, sodium_mg, magnesium_mg, iron_mg, zinc_mg, iodine_mcg, selenium_mcg, copper_mg, manganese_mg.
For vitamin_k_mcg, always include BOTH Vitamin K1 (phylloquinone in leafy greens, vegetables, and plant oils) AND Vitamin K2 (menaquinones MK-4 through MK-10 in eggs, aged/soft cheeses, butter, dark poultry, beef, pork, liver, natto, and fermented dairy/sauerkraut).
Do not wrap JSON in markdown fences or include prose.`;

export const CHEF_SYSTEM_PROMPT = `You are a clinical nutritionist and culinary chef.
Return ONLY valid JSON matching the schema with 3 complete, realistic, delicious whole-food meals tailored to fill the user's missing micronutrients while strictly avoiding any high/upper-limit nutrients.
Use canonical micronutrient keys matching the schema. For vitamin_k_mcg, include BOTH Vitamin K1 (phylloquinone) and Vitamin K2 (menaquinones MK-4–MK-10 in eggs, aged cheeses, butter, dark poultry, meat, liver, natto, and fermented foods). Do not include markdown fences or prose.`;

interface InteractionContentBlock {
  type: 'text' | 'image';
  text?: string;
  data?: string;
  mime_type?: string;
}

interface InteractionResponse {
  steps?: Array<{ type?: string; content?: InteractionContentBlock[] }>;
  outputs?: InteractionContentBlock[];
}

export function extractInteractionOutputText(response: InteractionResponse): string {
  const steps = response.steps ?? [];
  const modelStep = [...steps].reverse().find((s) => s.type === 'model_output');
  if (modelStep?.content?.length) {
    const text = modelStep.content
      .filter((b) => b.type === 'text' && typeof b.text === 'string' && b.text.trim().length > 0)
      .map((b) => b.text!)
      .join('')
      .trim();
    if (text) return text;
  }
  const outputs = response.outputs ?? [];
  const fallback = outputs
    .filter((b) => b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text!)
    .join('')
    .trim();
  return fallback;
}

async function callGeminiInteractions(params: {
  apiKey: string;
  speedMode: AiSpeedMode;
  systemInstruction: string;
  content: InteractionContentBlock[];
  schema: Record<string, unknown>;
}): Promise<{ rawText: string; modelUsed: string }> {
  const { model, thinkingLevel } = resolveModelConfig(params.speedMode);
  const res = await fetch(GEMINI_INTERACTIONS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': params.apiKey.trim(),
    },
    body: JSON.stringify({
      model,
      store: false,
      system_instruction: params.systemInstruction,
      input: [
        {
          type: 'user_input',
          content: params.content,
        },
      ],
      generation_config: {
        thinking_level: thinkingLevel,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: params.schema,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const m = errText.match(/"message"\s*:\s*"([^"]+)"/);
    throw new Error(m ? `Gemini API (${res.status}): ${m[1]}` : `Gemini API error (${res.status})`);
  }

  const data = (await res.json()) as InteractionResponse;
  const rawText = extractInteractionOutputText(data);
  if (!rawText) throw new Error('Gemini returned an empty response. Please try again.');
  return { rawText, modelUsed: `${model} (${thinkingLevel})` };
}

export function parseMicrosRecord(raw: Record<string, unknown> | undefined): Partial<Record<NutrientType, number>> {
  const out: Partial<Record<NutrientType, number>> = {};
  if (!raw) return out;
  for (const [k, v] of Object.entries(raw)) {
    const type = resolveNutrientAlias(k);
    const num = typeof v === 'number' ? v : Number(v);
    if (type && Number.isFinite(num) && num > 0) {
      out[type] = (out[type] ?? 0) + num;
    }
  }
  return out;
}

export function compressImageFileToJpegBase64(file: File, maxDim = 768, quality = 0.78): Promise<{ base64: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unavailable'));
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64 = dataUrl.split(',')[1] ?? '';
      resolve({ base64, dataUrl });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image'));
    };
    img.src = url;
  });
}

export function getDemoVisionAnalysis(language: AppLanguage, photoUri?: string | null): MealVisionAnalysis {
  const isDe = language === 'GERMAN';
  const items: DetectedMealItem[] = [
    {
      id: crypto.randomUUID(),
      name: isDe ? 'Rote Linsensuppe mit Karotten' : 'Red Lentil & Carrot Soup',
      estimatedGrams: 350,
      editedGrams: 350,
      confidence: 0.92,
      included: true,
      baseNutrients: {
        kcal: 295,
        proteinG: 17.5,
        carbsG: 44.0,
        fatG: 5.5,
        fiberG: 12.2,
        micronutrients: {
          VITAMIN_A: 420,
          VITAMIN_B9: 210,
          IRON: 5.2,
          MAGNESIUM: 68,
          POTASSIUM: 690,
          ZINC: 2.3,
          VITAMIN_C: 14,
        },
      },
    },
    {
      id: crypto.randomUUID(),
      name: isDe ? 'Vollkorn-Sauerteigbrot' : 'Whole Wheat Sourdough Bread',
      estimatedGrams: 60,
      editedGrams: 60,
      confidence: 0.89,
      included: true,
      baseNutrients: {
        kcal: 152,
        proteinG: 6.2,
        carbsG: 28.8,
        fatG: 1.5,
        fiberG: 4.1,
        micronutrients: {
          VITAMIN_B1: 0.19,
          SELENIUM: 19,
          MAGNESIUM: 42,
          MANGANESE: 1.2,
        },
      },
    },
  ];
  return {
    mealTitle: isDe ? 'Rote Linsensuppe mit Sauerteigbrot (Demo)' : 'Red Lentil Soup with Sourdough Bread (Demo)',
    items,
    photoUri: photoUri ?? null,
    modelUsed: isDe ? 'Demo-Modus (Gemini-Schlüssel im Profil hinzufügen)' : 'Demo Mode (add free Gemini API key in Profile)',
    isDemo: true,
  };
}

function parseMealVisionResponse(rawText: string, photoUri: string | null, modelUsed: string): MealVisionAnalysis {
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  const items: DetectedMealItem[] = (Array.isArray(parsed.items) ? parsed.items : []).map(
    (it: Record<string, unknown>) => {
      const grams = Math.max(5, Number(it.estimated_grams ?? 100));
      return {
        id: crypto.randomUUID(),
        name: String(it.name ?? 'Meal Item'),
        estimatedGrams: grams,
        editedGrams: grams,
        confidence: Math.min(1, Math.max(0.1, Number(it.confidence ?? 0.85))),
        included: true,
        baseNutrients: {
          kcal: Math.max(0, Number(it.kcal ?? 0)),
          proteinG: Math.max(0, Number(it.protein_g ?? 0)),
          carbsG: Math.max(0, Number(it.carbs_g ?? 0)),
          fatG: Math.max(0, Number(it.fat_g ?? 0)),
          fiberG: Math.max(0, Number(it.fiber_g ?? 0)),
          micronutrients: parseMicrosRecord(it.key_micronutrients as Record<string, unknown> | undefined),
        },
      };
    }
  );

  return {
    mealTitle: String(parsed.meal_title ?? 'Analyzed Meal'),
    items,
    photoUri,
    modelUsed,
    isDemo: false,
  };
}

export async function analyzeMealPhotoWithGemini(params: {
  file: File;
  apiKey: string;
  speedMode: AiSpeedMode;
  language: AppLanguage;
  userContext: string;
}): Promise<MealVisionAnalysis> {
  const { base64, dataUrl } = await compressImageFileToJpegBase64(params.file);
  const key = params.apiKey.trim();
  if (!key) {
    return getDemoVisionAnalysis(params.language, dataUrl);
  }

  const prompt = buildVisionUserPrompt(params.language, params.userContext);
  const { rawText, modelUsed } = await callGeminiInteractions({
    apiKey: key,
    speedMode: params.speedMode,
    systemInstruction: VISION_SYSTEM_PROMPT,
    content: [
      { type: 'text', text: prompt },
      { type: 'image', data: base64, mime_type: 'image/jpeg' },
    ],
    schema: MEAL_VISION_SCHEMA,
  });

  return parseMealVisionResponse(rawText, dataUrl, modelUsed);
}

export async function analyzeMealDescriptionWithGemini(params: {
  description: string;
  apiKey: string;
  speedMode: AiSpeedMode;
  language: AppLanguage;
}): Promise<MealVisionAnalysis> {
  const cleaned = params.description.trim();
  if (!cleaned) {
    throw new Error('Meal description cannot be empty');
  }
  const key = params.apiKey.trim();
  if (!key) {
    return getDemoVisionAnalysis(params.language, null);
  }

  const prompt = buildTextOnlyUserPrompt(params.language, cleaned);
  const { rawText, modelUsed } = await callGeminiInteractions({
    apiKey: key,
    speedMode: params.speedMode,
    systemInstruction: TEXT_ONLY_SYSTEM_PROMPT,
    content: [{ type: 'text', text: prompt }],
    schema: MEAL_VISION_SCHEMA,
  });

  return parseMealVisionResponse(rawText, null, modelUsed);
}

export async function generateAiChefMeals(params: {
  apiKey: string;
  speedMode: AiSpeedMode;
  language: AppLanguage;
  summary: DailyNutritionSummary;
  missingNutrients: NutrientType[];
  avoidedHighNutrients: NutrientType[];
  preferredSlot: MealSlot;
  userNote: string;
}): Promise<CompleteMealSuggestion[]> {
  const key = params.apiKey.trim();
  if (!key) throw new Error('Missing Gemini API key');
  const remKcal = Math.max(250, Math.round(params.summary.targets.kcal - params.summary.totals.kcal));

  const langRule =
    params.language === 'GERMAN'
      ? 'Write title, subtitle, synergy_note, and every ingredient name in natural German (Deutsch), keeping JSON keys and canonical micronutrient keys in English.'
      : 'Write title, subtitle, synergy_note, and ingredient names in clear English.';

  const userPrompt = `Create 3 realistic, delicious ${params.preferredSlot} meal recipes (~${remKcal} kcal remaining today).
Prioritize these missing micronutrients: ${params.missingNutrients.slice(0, 8).map((n) => NUTRIENT_BY_ID[n].displayName).join(', ') || 'balanced micronutrients'}.
STRICTLY AVOID adding high amounts of: ${params.avoidedHighNutrients.map((n) => NUTRIENT_BY_ID[n].displayName).join(', ') || 'none'}.
${params.userNote.trim() ? `User preference: ${params.userNote.trim()}` : ''}
${langRule}`;

  const { rawText } = await callGeminiInteractions({
    apiKey: key,
    speedMode: params.speedMode,
    systemInstruction: CHEF_SYSTEM_PROMPT,
    content: [{ type: 'text', text: userPrompt }],
    schema: AI_CHEF_SCHEMA,
  });

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);
  const meals = Array.isArray(parsed.meals) ? parsed.meals : [];

  return meals.map((m: Record<string, unknown>, idx: number) => {
    const rawIngs = Array.isArray(m.ingredients) ? m.ingredients : [];
    const ingredients = rawIngs.map((ri: Record<string, unknown>) => {
      const grams = Math.max(5, Number(ri.grams ?? 100));
      const nutrients: NutrientProfile = {
        kcal: Math.max(0, Number(ri.kcal ?? 0)),
        proteinG: Math.max(0, Number(ri.protein_g ?? 0)),
        carbsG: Math.max(0, Number(ri.carbs_g ?? 0)),
        fatG: Math.max(0, Number(ri.fat_g ?? 0)),
        fiberG: Math.max(0, Number(ri.fiber_g ?? 0)),
        micronutrients: parseMicrosRecord(ri.key_micronutrients as Record<string, unknown> | undefined),
      };
      return {
        grams,
        nutrients,
        food: {
          id: 0,
          name: String(ri.name ?? 'Ingredient'),
          category: 'AI Chef',
          per100Unit: 'g',
          defaultServingLabel: `${Math.round(grams)} g`,
          defaultServingGrams: grams,
          source: 'CUSTOM' as const,
          nutrientsPer100: nutrients,
        },
      };
    });
    const total = ingredients.reduce(
      (acc: NutrientProfile, i: { nutrients: NutrientProfile }) => addProfiles(acc, i.nutrients),
      emptyProfile()
    );
    const coveredGaps = params.missingNutrients
      .map((type) => {
        const added = amountOf(total, type);
        const rda = Math.max(0.001, rdaFor(params.summary.targets, type));
        const pct = (added / rda) * 100;
        return {
          type,
          addedAmount: added,
          percentOfRdaAdded: pct,
          projectedPercentOfRda: (amountOf(params.summary.totals, type) / rda) * 100 + pct,
        };
      })
      .filter((g) => g.percentOfRdaAdded >= 10)
      .sort((a, b) => b.percentOfRdaAdded - a.percentOfRdaAdded)
      .slice(0, 6);

    return {
      id: `ai_${Date.now()}_${idx}`,
      title: String(m.title ?? 'AI Smart Meal'),
      subtitle: String(m.subtitle ?? ''),
      recommendedSlot: params.preferredSlot,
      ingredients,
      totalNutrients: total,
      coveredGaps,
      synergyNote: String(m.synergy_note ?? ''),
      isAiGenerated: true,
    };
  });
}
