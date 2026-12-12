import { NUTRIENT_BY_ID } from '../domain/i18n';
import type { FoodItem, NutrientProfile, NutrientType } from '../domain/types';
import { enrichMicronutrients, type OffIngredient } from './enrichmentEngine';

const OFF_KEYS: Partial<Record<NutrientType, string[]>> = {
  SODIUM: ['sodium'],
  POTASSIUM: ['potassium'],
  CALCIUM: ['calcium'],
  PHOSPHORUS: ['phosphorus'],
  MAGNESIUM: ['magnesium'],
  IRON: ['iron'],
  ZINC: ['zinc'],
  IODINE: ['iodine'],
  SELENIUM: ['selenium'],
  COPPER: ['copper'],
  MANGANESE: ['manganese'],
  VITAMIN_A: ['vitamin-a'],
  VITAMIN_B1: ['vitamin-b1', 'thiamin', 'thiamine'],
  VITAMIN_B2: ['vitamin-b2', 'riboflavin'],
  VITAMIN_B3: ['vitamin-pp', 'vitamin-b3', 'niacin'],
  VITAMIN_B5: ['pantothenic-acid', 'vitamin-b5'],
  VITAMIN_B6: ['vitamin-b6', 'pyridoxine'],
  VITAMIN_B7: ['biotin', 'vitamin-b7'],
  VITAMIN_B9: ['vitamin-b9', 'folates', 'folic-acid'],
  VITAMIN_B12: ['vitamin-b12', 'cobalamin'],
  VITAMIN_C: ['vitamin-c', 'ascorbic-acid'],
  VITAMIN_D: ['vitamin-d', 'cholecalciferol'],
  VITAMIN_E: ['vitamin-e', 'alpha-tocopherol'],
};

const VITAMIN_K1_KEYS = ['vitamin-k1', 'phylloquinone'];
const VITAMIN_K2_GENERIC_KEYS = ['vitamin-k2', 'menaquinone'];
const VITAMIN_K2_MK4_KEYS = ['menaquinone-4', 'mk-4'];
const VITAMIN_K2_MK7_KEYS = ['menaquinone-7', 'mk-7'];

function numAt(obj: Record<string, unknown> | undefined, key: string): number | null {
  if (!obj) return null;
  const v = obj[key];
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function readMacro(nutriments: Record<string, unknown> | undefined, key: string, servingGrams: number): number | null {
  const direct = numAt(nutriments, `${key}_100g`);
  if (direct !== null) return direct;
  const serving = numAt(nutriments, `${key}_serving`);
  if (serving !== null && servingGrams > 0) return (serving / servingGrams) * 100;
  return null;
}

function toTargetUnit(rawGrams: number, type: NutrientType, declaredUnit?: string): number {
  const target = NUTRIENT_BY_ID[type].unit;
  const u = (declaredUnit ?? '').toLowerCase().trim();
  if (u === 'mg') return target === 'µg' ? rawGrams * 1000 : rawGrams;
  if (u === 'µg' || u === 'ug' || u === 'mcg') return target === 'mg' ? rawGrams / 1000 : rawGrams;
  if (u === 'iu' && type === 'VITAMIN_D') return rawGrams * 0.025;
  if (u === 'iu' && type === 'VITAMIN_A') return rawGrams * 0.3;
  // OpenFoodFacts default _100g is in grams
  return target === 'µg' ? rawGrams * 1_000_000 : rawGrams * 1000;
}

function readSingleOffMicro(
  nutriments: Record<string, unknown>,
  alias: string,
  type: NutrientType,
  servingGrams: number
): number | null {
  const val100 = numAt(nutriments, `${alias}_100g`);
  if (val100 !== null && val100 > 0) {
    const converted = toTargetUnit(val100, type);
    if (converted > 0) return converted;
  }
  const valVal = numAt(nutriments, `${alias}_value`);
  const unitStr = typeof nutriments[`${alias}_unit`] === 'string' ? (nutriments[`${alias}_unit`] as string) : undefined;
  if (valVal !== null && valVal > 0 && unitStr) {
    const converted = toTargetUnit(valVal, type, unitStr);
    if (converted > 0) return converted;
  }
  const valServ = numAt(nutriments, `${alias}_serving`);
  if (valServ !== null && valServ > 0 && servingGrams > 0) {
    const converted = toTargetUnit((valServ / servingGrams) * 100, type);
    if (converted > 0) return converted;
  }
  return null;
}

/**
 * Reads total Vitamin K (µg per 100g/ml) combining Vitamin K1 (phylloquinone) and
 * Vitamin K2 (menaquinones such as MK-4 and MK-7). Uses `max(totalVitaminK, k1 + k2)`
 * so labels reporting both total `vitamin-k` and K1/K2 never double-count, while
 * K2-only labels or labels where `vitamin-k` copied K1 still capture K2 accurately.
 */
function extractVitaminKMcg(
  nutriments: Record<string, unknown>,
  servingGrams: number
): number | null {
  const firstPositive = (keys: string[]): number | null => {
    for (const key of keys) {
      const v = readSingleOffMicro(nutriments, key, 'VITAMIN_K', servingGrams);
      if (v !== null && v > 0) return v;
    }
    return null;
  };

  const totalK = readSingleOffMicro(nutriments, 'vitamin-k', 'VITAMIN_K', servingGrams);
  const k1 = firstPositive(VITAMIN_K1_KEYS);
  const k2Generic = firstPositive(VITAMIN_K2_GENERIC_KEYS);
  const mk4 = firstPositive(VITAMIN_K2_MK4_KEYS);
  const mk7 = firstPositive(VITAMIN_K2_MK7_KEYS);
  const k2Subforms = (mk4 ?? 0) + (mk7 ?? 0);
  const k2 = Math.max(k2Generic ?? 0, k2Subforms);

  const combinedSubforms = (k1 ?? 0) + k2;
  const best = Math.max(totalK ?? 0, combinedSubforms);
  return best > 0 ? best : null;
}

function extractLabelMicros(
  nutriments: Record<string, unknown> | undefined,
  servingGrams: number
): Partial<Record<NutrientType, number>> {
  const micros: Partial<Record<NutrientType, number>> = {};
  if (!nutriments) return micros;

  for (const [type, aliases] of Object.entries(OFF_KEYS) as Array<[NutrientType, string[]]>) {
    for (const alias of aliases) {
      const val = readSingleOffMicro(nutriments, alias, type, servingGrams);
      if (val !== null && val > 0) {
        micros[type] = val;
        break;
      }
    }
  }

  // Vitamin K: combine Vitamin K1 (phylloquinone) + Vitamin K2 (menaquinones MK-4 / MK-7)
  const vitaminK = extractVitaminKMcg(nutriments, servingGrams);
  if (vitaminK !== null && vitaminK > 0) {
    micros.VITAMIN_K = vitaminK;
  }

  // Fallback: derive sodium from salt_100g (1g salt = 393 mg sodium)
  if (!micros.SODIUM) {
    const saltG = readMacro(nutriments, 'salt', servingGrams);
    if (saltG !== null && saltG > 0) {
      micros.SODIUM = saltG * 393;
    }
  }

  return micros;
}

export interface OffApiResponse {
  code?: string;
  status?: number;
  product?: {
    product_name?: string;
    product_name_de?: string;
    product_name_en?: string;
    generic_name?: string;
    generic_name_de?: string;
    generic_name_en?: string;
    brands?: string;
    serving_size?: string;
    serving_quantity?: number;
    nutrition_data_per?: string;
    categories_tags?: string[];
    food_groups_tags?: string[];
    pnns_groups_1?: string;
    pnns_groups_2?: string;
    ingredients?: OffIngredient[];
    nutriments?: Record<string, unknown>;
  };
}

export function mapOffResponseToFood(barcode: string, response: OffApiResponse): Omit<FoodItem, 'id'> | null {
  if (response.status !== 1 || !response.product) return null;
  const p = response.product;
  const name = [p.product_name, p.product_name_de, p.product_name_en, p.generic_name, p.generic_name_de, p.generic_name_en].find(
    (s) => s && s.trim().length > 0
  );
  if (!name) return null;

  const genericName = [p.generic_name, p.generic_name_de, p.generic_name_en].find((s) => s && s.trim().length > 0) ?? null;

  let servingGrams = 100;
  let unit: 'g' | 'ml' = 'g';
  const match = p.serving_size?.match(/(\d+(?:[.,]\d+)?)\s*(ml|g)/i);
  if (match) {
    servingGrams = Math.max(1, Number(match[1].replace(',', '.')));
    if (match[2].toLowerCase() === 'ml') unit = 'ml';
  } else if (p.serving_quantity && p.serving_quantity > 0) {
    servingGrams = p.serving_quantity;
  }
  if (p.nutrition_data_per?.toLowerCase().includes('ml')) unit = 'ml';

  const nut = p.nutriments;
  const energyUnit = typeof nut?.energy_unit === 'string' ? nut.energy_unit.toLowerCase() : '';
  const kcal =
    readMacro(nut, 'energy-kcal', servingGrams) ??
    (readMacro(nut, 'energy-kj', servingGrams) !== null ? readMacro(nut, 'energy-kj', servingGrams)! / 4.184 : null) ??
    (readMacro(nut, 'energy', servingGrams) !== null
      ? energyUnit === 'kcal'
        ? readMacro(nut, 'energy', servingGrams)!
        : readMacro(nut, 'energy', servingGrams)! / 4.184
      : 0);

  const labelMicros = extractLabelMicros(nut, servingGrams);
  const baseMacros: NutrientProfile = {
    kcal: Math.max(0, kcal),
    proteinG: Math.max(0, readMacro(nut, 'proteins', servingGrams) ?? 0),
    carbsG: Math.max(0, readMacro(nut, 'carbohydrates', servingGrams) ?? 0),
    fatG: Math.max(0, readMacro(nut, 'fat', servingGrams) ?? 0),
    fiberG: Math.max(0, readMacro(nut, 'fiber', servingGrams) ?? 0),
    micronutrients: labelMicros,
  };

  const enriched = enrichMicronutrients({
    productName: name.trim(),
    genericName: genericName?.trim(),
    categoriesTags: p.categories_tags ?? [],
    foodGroupsTags: p.food_groups_tags ?? [],
    pnnsGroups1: p.pnns_groups_1,
    pnnsGroups2: p.pnns_groups_2,
    ingredients: p.ingredients ?? [],
    baseMacros,
    per100Unit: unit,
    labelMicros,
  });

  return {
    name: name.trim(),
    brand: p.brands?.split(',')[0]?.trim() || null,
    category: 'Scanned Products',
    per100Unit: unit,
    defaultServingLabel: p.serving_size?.trim() || `${Math.round(servingGrams)} ${unit}`,
    defaultServingGrams: servingGrams,
    barcode,
    source: 'OPEN_FOOD_FACTS',
    nutrientsPer100: {
      ...baseMacros,
      micronutrients: enriched.mergedMicros,
      micronutrientNote: enriched.provenanceNote,
    },
  };
}

export async function fetchOpenFoodFactsProduct(barcode: string): Promise<Omit<FoodItem, 'id'> | null> {
  const clean = barcode.trim();
  if (!clean) return null;
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`OpenFoodFacts HTTP ${res.status}`);
  const data = (await res.json()) as OffApiResponse;
  return mapOffResponseToFood(clean, data);
}
