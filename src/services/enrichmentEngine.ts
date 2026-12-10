import { GENERIC_FOOD_GROUPS, REFERENCE_MICRO_PROFILES } from '../data/generated/enrichmentProfiles';
import type { FoodItem, NutrientProfile, NutrientType, ReferenceMicroProfile } from '../domain/types';

export interface OffIngredient {
  id?: string | null;
  text?: string | null;
  percent_estimate?: number | null;
}

export interface EnrichmentOutput {
  mergedMicros: Partial<Record<NutrientType, number>>;
  provenanceNote: string;
}

const RICH_LABEL_THRESHOLD = 5;
const INGREDIENT_MIN_COVERAGE_PCT = 25;
const WATER_HEAVY_MIN_COVERAGE_PCT = 12;
const MACRO_FALLBACK_SCALE = 0.7;

export function isStaleUnenriched(food: FoodItem): boolean {
  if (food.source !== 'OPEN_FOOD_FACTS') return false;
  if (Object.keys(food.nutrientsPer100.micronutrients).length > 2) return false;
  const note = food.nutrientsPer100.micronutrientNote;
  return !note || note === 'Minimal natural micronutrients' || note.startsWith('Label only');
}

export function isNonNutritiveNote(note?: string | null): boolean {
  if (!note) return false;
  return note === 'Minimal natural micronutrients' || note === 'Label only (beverage / refined)';
}

const HARD_NON_NUTRITIVE_TAGS = [
  'en:spring-waters',
  'en:mineral-waters',
  'en:flavored-waters',
  'en:still-waters',
  'en:sparkling-waters',
  'en:sodas',
  'en:artificially-sweetened-beverages',
  'en:colas',
  'en:energy-drinks',
  'en:sugars',
  'en:candies',
  'en:gummy-candies',
  'en:chewing-gum',
  'en:alcoholic-beverages',
  'en:beers',
  'en:wines',
  'en:spirits',
];

const HARD_NON_NUTRITIVE_KEYWORDS = [
  'cola',
  'pepsi',
  'fanta',
  'sprite',
  'limonade',
  'energy drink',
  'red bull',
  'mineralwasser',
  'tafelwasser',
  'trinkwasser',
  'still water',
  'sparkling water',
  'spring water',
  'sprudel',
  'selters',
  'gummibären',
  'gummibaeren',
  'haribo',
  'kristallzucker',
  'kaugummi',
  'bonbon',
  'vodka',
  'whisky',
  'bier',
  'wein',
  'prosecco',
  'sekt',
];

function containsWordOrPhrase(text: string, keyword: string): boolean {
  if (!keyword) return false;
  const idx = text.indexOf(keyword);
  if (idx < 0) return false;
  const beforeOk = idx === 0 || !/[a-z0-9äöüß]/i.test(text[idx - 1]);
  const endIdx = idx + keyword.length;
  const afterOk = endIdx === text.length || !/[a-z0-9äöüß]/i.test(text[endIdx]);
  return (beforeOk && afterOk) || keyword.length >= 5;
}

function mergePreservingLabel(
  labelMicros: Partial<Record<NutrientType, number>>,
  estimatedMicros: Partial<Record<NutrientType, number>>
): Partial<Record<NutrientType, number>> {
  const merged: Partial<Record<NutrientType, number>> = {};
  for (const [k, v] of Object.entries(estimatedMicros)) {
    if (typeof v === 'number' && v > 0) merged[k as NutrientType] = v;
  }
  for (const [k, v] of Object.entries(labelMicros)) {
    if (typeof v === 'number' && v > 0) merged[k as NutrientType] = v;
  }
  return merged;
}

function findBestSpecificMatch(tags: Set<string>, combinedText: string): ReferenceMicroProfile | null {
  let best: ReferenceMicroProfile | null = null;
  let bestScore = 0;

  for (const profile of REFERENCE_MICRO_PROFILES) {
    let score = 0;
    for (const tag of profile.categoryTags) {
      if (tags.has(tag)) score += 10;
    }
    for (const kw of profile.keywords) {
      if (containsWordOrPhrase(combinedText, kw)) {
        score += kw.includes(' ') ? 8 : 5;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }
  return bestScore >= 5 ? best : null;
}

function blendFromIngredients(
  ingredients: OffIngredient[]
): { blended: Partial<Record<NutrientType, number>>; summary: string } | null {
  if (!ingredients.length) return null;
  const blended: Partial<Record<NutrientType, number>> = {};
  const matchedNames: string[] = [];
  let covered = 0;
  let waterPct = 0;

  for (const ing of ingredients) {
    const pct = ing.percent_estimate ?? 0;
    if (pct <= 1) continue;
    const idLower = (ing.id ?? '').toLowerCase();
    const textLower = (ing.text ?? '').toLowerCase().trim();
    if (idLower === 'en:water' || textLower === 'water' || textLower === 'wasser' || textLower === 'trinkwasser') {
      waterPct += pct;
      continue;
    }
    const ingTags = ing.id ? new Set([ing.id.toLowerCase()]) : new Set<string>();
    const ingText = [ing.text?.toLowerCase(), ing.id?.split(':')[1]?.replace(/-/g, ' ').toLowerCase()]
      .filter(Boolean)
      .join(' ');
    const matched = findBestSpecificMatch(ingTags, ingText);
    if (!matched) continue;
    const weight = Math.min(1, Math.max(0, pct / 100));
    covered += pct;
    const shortName = matched.displayName.split(' (')[0];
    if (matchedNames.length < 3 && !matchedNames.includes(shortName)) {
      matchedNames.push(shortName);
    }
    for (const [k, v] of Object.entries(matched.microsPer100)) {
      if (typeof v === 'number' && v > 0) {
        const key = k as NutrientType;
        blended[key] = (blended[key] ?? 0) + v * weight;
      }
    }
  }

  const minRequired = waterPct >= 20 ? WATER_HEAVY_MIN_COVERAGE_PCT : INGREDIENT_MIN_COVERAGE_PCT;
  if (covered < minRequired || Object.keys(blended).length === 0) return null;
  return { blended, summary: matchedNames.join(', ') };
}

function matchBroadFoodGroup(
  tags: Set<string>,
  pnns1: string | null | undefined,
  pnns2: string | null | undefined,
  text: string
) {
  const blob = `${Array.from(tags).join(' ')} ${(pnns1 ?? '').toLowerCase()} ${(pnns2 ?? '').toLowerCase()} ${text}`;
  if (blob.includes('plant-based-milk') || blob.includes('plant milk') || blob.includes('pflanzendrink'))
    return GENERIC_FOOD_GROUPS.PLANT_MILK;
  if (blob.includes('cheese') || blob.includes('käse') || blob.includes('kaese')) return GENERIC_FOOD_GROUPS.CHEESE;
  if (blob.includes('milk-and-yogurt') || blob.includes('dairies') || blob.includes('dairy') || blob.includes('milchprodukt'))
    return GENERIC_FOOD_GROUPS.DAIRY_YOGURT;
  if (blob.includes('fish') || blob.includes('seafood') || blob.includes('fisch')) return GENERIC_FOOD_GROUPS.FISH_SEAFOOD;
  if (blob.includes('meat') || blob.includes('poultry') || blob.includes('fleisch') || blob.includes('geflügel') || blob.includes('wurst'))
    return GENERIC_FOOD_GROUPS.MEAT_POULTRY;
  if (blob.includes('legume') || blob.includes('pulse') || blob.includes('hülsenfrüchte')) return GENERIC_FOOD_GROUPS.LEGUMES;
  if (blob.includes('nuts') || blob.includes('seeds') || blob.includes('nüsse') || blob.includes('kerne'))
    return GENERIC_FOOD_GROUPS.NUTS_SEEDS;
  if (blob.includes('plant-oils') || blob.includes('vegetable-oils') || blob.includes('speiseöl'))
    return GENERIC_FOOD_GROUPS.PLANT_OILS_FATS;
  if ((blob.includes('whole') && (blob.includes('cereal') || blob.includes('bread') || blob.includes('grain'))) || blob.includes('vollkorn') || blob.includes('müsli') || blob.includes('granola'))
    return GENERIC_FOOD_GROUPS.WHOLE_GRAINS_BREAD;
  if (blob.includes('cereals') || blob.includes('bread') || blob.includes('pasta') || blob.includes('noodles') || blob.includes('getreide'))
    return GENERIC_FOOD_GROUPS.REFINED_GRAINS_PASTA;
  if (blob.includes('vegetable-juice') || blob.includes('gemüsesaft') || blob.includes('broth') || blob.includes('brühe'))
    return GENERIC_FOOD_GROUPS.VEGETABLE_JUICE;
  if (blob.includes('schorle') || blob.includes('spritzer') || blob.includes('nectar') || blob.includes('nektar'))
    return GENERIC_FOOD_GROUPS.FRUIT_SPRITZER;
  if (blob.includes('vegetable') || blob.includes('gemüse') || blob.includes('soup')) return GENERIC_FOOD_GROUPS.VEGETABLES;
  if (blob.includes('fruit') || blob.includes('obst') || blob.includes('juice') || blob.includes('saft') || blob.includes('smoothie'))
    return GENERIC_FOOD_GROUPS.FRUITS;
  if (blob.includes('protein-bar') || blob.includes('proteinriegel') || blob.includes('eiweißriegel') || blob.includes('high-protein'))
    return GENERIC_FOOD_GROUPS.PROTEIN_BAR_SNACK;
  if (blob.includes('sauce') || blob.includes('soße') || blob.includes('sosse') || blob.includes('pesto') || blob.includes('spread') || blob.includes('aufstrich') || blob.includes('dip') || blob.includes('dressing') || blob.includes('condiment'))
    return GENERIC_FOOD_GROUPS.SAUCES_SPREADS_DIPS;
  if (blob.includes('pizza') || blob.includes('meals') || blob.includes('prepared') || blob.includes('fertiggericht') || blob.includes('sandwich') || blob.includes('wrap') || blob.includes('lasagn') || blob.includes('maultasch') || blob.includes('spätzle') || blob.includes('knödel') || blob.includes('eintopf'))
    return GENERIC_FOOD_GROUPS.COMPOSITE_MEAL;
  if (blob.includes('crisps') || blob.includes('chips') || blob.includes('cracker') || blob.includes('pretzel') || blob.includes('brezel') || blob.includes('popcorn') || blob.includes('salty-snacks') || blob.includes('knabber'))
    return GENERIC_FOOD_GROUPS.SAVORY_SNACKS;
  if (blob.includes('ice-cream') || blob.includes('pudding') || blob.includes('dessert') || blob.includes('milchreis') || blob.includes('cake') || blob.includes('kuchen') || blob.includes('pastry') || blob.includes('gebäck'))
    return GENERIC_FOOD_GROUPS.DESSERTS_ICE_CREAM;
  if (blob.includes('dried-fruit') || blob.includes('trockenobst') || blob.includes('jam') || blob.includes('marmelade') || blob.includes('konfitüre') || blob.includes('honey') || blob.includes('honig'))
    return GENERIC_FOOD_GROUPS.DRIED_FRUIT_JAM;
  if (blob.includes('chocolate') || blob.includes('cocoa') || blob.includes('biscuit') || blob.includes('bakery') || blob.includes('keks'))
    return GENERIC_FOOD_GROUPS.COCOA_BAKERY;
  return null;
}

function classifyByMacroSignature(macros: NutrientProfile, unit: string) {
  if (macros.kcal <= 5) return null;
  if (macros.fatG >= 75 && macros.proteinG < 2.5 && macros.carbsG < 3) return GENERIC_FOOD_GROUPS.PLANT_OILS_FATS;
  if (macros.fatG >= 35 && macros.proteinG >= 12 && macros.fiberG >= 4) return GENERIC_FOOD_GROUPS.NUTS_SEEDS;
  if (macros.proteinG >= 18 && macros.carbsG < 6 && macros.fiberG < 1.5) {
    return macros.fatG >= 22 ? GENERIC_FOOD_GROUPS.CHEESE : GENERIC_FOOD_GROUPS.MEAT_POULTRY;
  }
  if (macros.proteinG >= 15 && macros.carbsG >= 6) return GENERIC_FOOD_GROUPS.PROTEIN_BAR_SNACK;
  if (macros.carbsG >= 38 && macros.fiberG >= 5 && macros.proteinG >= 7) return GENERIC_FOOD_GROUPS.WHOLE_GRAINS_BREAD;
  if (macros.proteinG >= 6 && macros.carbsG >= 12 && macros.fiberG >= 4.5 && macros.fatG < 6) return GENERIC_FOOD_GROUPS.LEGUMES;
  if (unit !== 'ml' && macros.carbsG >= 40 && macros.fatG >= 14) return GENERIC_FOOD_GROUPS.SAVORY_SNACKS;
  if (unit === 'ml' && macros.proteinG >= 2.5 && macros.carbsG >= 2.5 && macros.carbsG <= 8 && macros.fatG <= 5)
    return GENERIC_FOOD_GROUPS.DAIRY_YOGURT;
  if (unit !== 'ml' && macros.kcal >= 90 && macros.proteinG >= 5 && macros.carbsG >= 8 && macros.fatG >= 2)
    return GENERIC_FOOD_GROUPS.COMPOSITE_MEAL;
  if (macros.kcal >= 70 && macros.kcal <= 230 && macros.proteinG >= 2 && macros.fatG >= 1.5 && macros.carbsG >= 8)
    return GENERIC_FOOD_GROUPS.DESSERTS_ICE_CREAM;
  if (unit !== 'ml' && macros.kcal >= 15 && macros.kcal <= 95 && macros.proteinG < 5 && macros.fatG < 3 && macros.fiberG >= 1.5)
    return GENERIC_FOOD_GROUPS.VEGETABLES;
  if (macros.carbsG >= 45 && macros.proteinG >= 6 && macros.fatG < 12) return GENERIC_FOOD_GROUPS.REFINED_GRAINS_PASTA;
  if (unit !== 'ml' && macros.kcal >= 35 && macros.kcal <= 380 && (macros.fatG >= 4 || (macros.carbsG >= 6 && macros.proteinG >= 1)))
    return GENERIC_FOOD_GROUPS.SAUCES_SPREADS_DIPS;
  return null;
}

export function enrichMicronutrients(params: {
  productName: string;
  genericName?: string | null;
  categoriesTags: string[];
  foodGroupsTags: string[];
  pnnsGroups1?: string | null;
  pnnsGroups2?: string | null;
  ingredients: OffIngredient[];
  baseMacros: NutrientProfile;
  per100Unit: string;
  labelMicros: Partial<Record<NutrientType, number>>;
}): EnrichmentOutput {
  const labelCount = Object.keys(params.labelMicros).length;
  if (labelCount >= RICH_LABEL_THRESHOLD) {
    return {
      mergedMicros: params.labelMicros,
      provenanceNote: `From product label (${labelCount} micros)`,
    };
  }

  const tags = new Set([...params.categoriesTags, ...params.foodGroupsTags].map((s) => s.toLowerCase().trim()));
  const text = [params.productName, params.genericName].filter(Boolean).join(' ').toLowerCase();
  const p2 = (params.pnnsGroups2 ?? '').toLowerCase();

  // Hard guard
  const isHardNonNutritive =
    Array.from(tags).some((tag) => HARD_NON_NUTRITIVE_TAGS.some((sig) => tag.includes(sig))) ||
    p2.includes('alcoholic') ||
    HARD_NON_NUTRITIVE_KEYWORDS.some((kw) => containsWordOrPhrase(text, kw));

  if (isHardNonNutritive) {
    return {
      mergedMicros: params.labelMicros,
      provenanceNote: labelCount > 0 ? 'Label only (beverage / refined)' : 'Minimal natural micronutrients',
    };
  }

  // Stage A: Specific whole-food & natural beverage match (97 EN/DE USDA profiles)
  const specific = findBestSpecificMatch(tags, text);
  if (specific) {
    return {
      mergedMicros: mergePreservingLabel(params.labelMicros, specific.microsPer100),
      provenanceNote: `${labelCount > 0 ? 'Label + ' : ''}Est. via ${specific.displayName}`,
    };
  }

  // Stage B: Ingredients blend
  const blended = blendFromIngredients(params.ingredients);
  if (blended) {
    return {
      mergedMicros: mergePreservingLabel(params.labelMicros, blended.blended),
      provenanceNote: `${labelCount > 0 ? 'Label + ' : ''}Est. from ingredients (${blended.summary})`,
    };
  }

  // Soft guard for unrecognized sweetened soft drinks, zero-cal liquids, or pure refined sugar/candy
  const isSoftNonNutritive =
    Array.from(tags).some((t) => t.includes('en:sweetened-beverages')) ||
    p2.includes('sweetened beverages') ||
    (p2.includes('waters') && !Array.from(tags).some((t) => t.includes('coconut'))) ||
    (params.per100Unit === 'ml' && params.baseMacros.kcal <= 8 && params.baseMacros.proteinG < 0.5 && params.baseMacros.fatG < 0.5) ||
    (params.baseMacros.carbsG >= 80 && params.baseMacros.proteinG < 1.5 && params.baseMacros.fiberG < 1 && params.baseMacros.fatG < 2);

  if (isSoftNonNutritive) {
    return {
      mergedMicros: params.labelMicros,
      provenanceNote: labelCount > 0 ? 'Label only (beverage / refined)' : 'Minimal natural micronutrients',
    };
  }

  // Stage C: Broad food group
  const broad = matchBroadFoodGroup(tags, params.pnnsGroups1, params.pnnsGroups2, text);
  if (broad) {
    return {
      mergedMicros: mergePreservingLabel(params.labelMicros, broad.microsPer100),
      provenanceNote: `${labelCount > 0 ? 'Label + ' : ''}Generic group: ${broad.label}`,
    };
  }

  // Stage D: Macro archetype fallback (0.7x)
  const macroGroup = classifyByMacroSignature(params.baseMacros, params.per100Unit);
  if (macroGroup) {
    const conservative: Partial<Record<NutrientType, number>> = {};
    for (const [k, v] of Object.entries(macroGroup.microsPer100)) {
      if (typeof v === 'number' && v > 0) conservative[k as NutrientType] = v * MACRO_FALLBACK_SCALE;
    }
    return {
      mergedMicros: mergePreservingLabel(params.labelMicros, conservative),
      provenanceNote: `${labelCount > 0 ? 'Label + ' : ''}Est. from macro profile: ${macroGroup.label}`,
    };
  }

  return {
    mergedMicros: params.labelMicros,
    provenanceNote: `Label only (${labelCount} micros) — tap Match Base Food`,
  };
}

export function enrichCachedOffline(food: FoodItem): FoodItem {
  const output = enrichMicronutrients({
    productName: food.name,
    genericName: food.brand,
    categoriesTags: [],
    foodGroupsTags: [],
    pnnsGroups1: null,
    pnnsGroups2: null,
    ingredients: [],
    baseMacros: food.nutrientsPer100,
    per100Unit: food.per100Unit,
    labelMicros: food.nutrientsPer100.micronutrients,
  });
  return {
    ...food,
    nutrientsPer100: {
      ...food.nutrientsPer100,
      micronutrients: output.mergedMicros,
      micronutrientNote: output.provenanceNote,
    },
  };
}

export function applyAiMicronutrientEstimate(
  scannedFood: FoodItem,
  aiMicros: Partial<Record<NutrientType, number>>
): FoodItem {
  const note = scannedFood.nutrientsPer100.micronutrientNote ?? '';
  const isPureLabel = !note || note.startsWith('From product label') || note.startsWith('Label only');
  const preserved: Partial<Record<NutrientType, number>> = isPureLabel
    ? scannedFood.nutrientsPer100.micronutrients
    : scannedFood.nutrientsPer100.micronutrients.SODIUM
      ? { SODIUM: scannedFood.nutrientsPer100.micronutrients.SODIUM }
      : {};
  const merged = mergePreservingLabel(preserved, aiMicros);
  return {
    ...scannedFood,
    nutrientsPer100: {
      ...scannedFood.nutrientsPer100,
      micronutrients: merged,
      micronutrientNote: Object.keys(preserved).length > 0 ? 'Label + Estimated via Gemini AI' : 'Estimated via Gemini AI',
    },
  };
}

export function applyManualBaseFoodMatch(scannedFood: FoodItem, referenceFood: FoodItem): FoodItem {
  const note = scannedFood.nutrientsPer100.micronutrientNote ?? '';
  const isPureLabel = !note || note.startsWith('From product label') || note.startsWith('Label only');
  const preserved: Partial<Record<NutrientType, number>> = isPureLabel
    ? scannedFood.nutrientsPer100.micronutrients
    : scannedFood.nutrientsPer100.micronutrients.SODIUM
      ? { SODIUM: scannedFood.nutrientsPer100.micronutrients.SODIUM }
      : {};

  return {
    ...scannedFood,
    nutrientsPer100: {
      ...scannedFood.nutrientsPer100,
      micronutrients: mergePreservingLabel(preserved, referenceFood.nutrientsPer100.micronutrients),
      micronutrientNote: `Matched to ${referenceFood.name}`,
    },
  };
}
