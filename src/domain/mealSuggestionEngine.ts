import { CURATED_MEAL_TEMPLATES } from '../data/generated/mealTemplates';
import { NUTRIENT_BY_ID } from './i18n';
import { addProfiles, amountOf, emptyProfile, rdaFor, scalePer100 } from './nutritionCalculator';
import type {
  AppLanguage,
  CompleteMealSuggestion,
  DailyNutritionSummary,
  FoodItem,
  MealSuggestionResult,
  NutrientGapCoverage,
  NutrientProfile,
  NutrientType,
  SuggestedMealIngredient,
} from './types';

const STRICT_AVOIDED_CAP = 0.12;
const RELAXED_AVOIDED_CAP = 0.25;

export function suggestCompleteMeals(
  summary: DailyNutritionSummary,
  availableFoods: FoodItem[],
  maxResults = 4,
  chronicDeficitNutrients: NutrientType[] = [],
  language: AppLanguage = 'ENGLISH'
): MealSuggestionResult {
  const missingSet = new Set(
    summary.micronutrientStatuses.filter((s) => s.status === 'LOW').map((s) => s.type)
  );
  const chronicSet = new Set(chronicDeficitNutrients);
  for (const c of chronicSet) missingSet.add(c);

  const avoidedHigh = summary.micronutrientStatuses
    .filter((s) => {
      if (s.status === 'HIGH') return true;
      if (s.upperLimit !== null && s.consumed >= s.upperLimit * 0.85) return true;
      return false;
    })
    .map((s) => s.type);

  const missingNutrients = Array.from(missingSet);
  const byName = new Map(availableFoods.map((f) => [f.name, f]));

  const evaluateCandidate = (
    id: string,
    title: string,
    subtitle: string,
    synergyNote: string,
    slot: CompleteMealSuggestion['recommendedSlot'],
    ingredients: SuggestedMealIngredient[],
    avoidedCap: number
  ): { suggestion: CompleteMealSuggestion; score: number } | null => {
    if (ingredients.length === 0) return null;
    const total = ingredients.reduce((acc, i) => addProfiles(acc, i.nutrients), emptyProfile());

    // Guardrail: never push avoided HIGH nutrients or exceed any UL
    for (const avoided of avoidedHigh) {
      const added = amountOf(total, avoided);
      const rda = Math.max(0.001, rdaFor(summary.targets, avoided));
      if (added / rda > avoidedCap) return null;
      const ul = NUTRIENT_BY_ID[avoided].upperLimit;
      if (ul !== null && amountOf(summary.totals, avoided) + added > ul) return null;
    }

    const coveredGaps: NutrientGapCoverage[] = [];
    let score = 0;
    for (const type of missingNutrients) {
      const added = amountOf(total, type);
      const rda = Math.max(0.001, rdaFor(summary.targets, type));
      const pctAdded = (added / rda) * 100;
      if (pctAdded >= 10) {
        const curPct = (amountOf(summary.totals, type) / rda) * 100;
        const proj = curPct + pctAdded;
        coveredGaps.push({
          type,
          addedAmount: added,
          percentOfRdaAdded: pctAdded,
          projectedPercentOfRda: proj,
        });
        const chronicBoost = chronicSet.has(type) ? 1.35 : 1.0;
        score += Math.min(pctAdded, 65) * chronicBoost;
      }
    }

    coveredGaps.sort((a, b) => b.percentOfRdaAdded - a.percentOfRdaAdded);

    return {
      score,
      suggestion: {
        id,
        title,
        subtitle,
        recommendedSlot: slot,
        ingredients,
        totalNutrients: total,
        coveredGaps: coveredGaps.slice(0, 6),
        synergyNote,
        isAiGenerated: false,
      },
    };
  };

  const runPass = (cap: number) => {
    const scored: Array<{ suggestion: CompleteMealSuggestion; score: number }> = [];
    for (const tpl of CURATED_MEAL_TEMPLATES) {
      const resolved: SuggestedMealIngredient[] = [];
      let valid = true;
      for (const spec of tpl.ingredients) {
        const food = byName.get(spec.foodName);
        if (!food) {
          if (!spec.optionalBooster) valid = false;
          continue;
        }
        const nutrients = scalePer100(food.nutrientsPer100, spec.grams);
        if (spec.optionalBooster && avoidedHigh.length > 0) {
          const hurts = avoidedHigh.some((a) => {
            const rda = Math.max(0.001, rdaFor(summary.targets, a));
            return amountOf(nutrients, a) / rda > cap * 0.6;
          });
          if (hurts) continue;
        }
        resolved.push({ food, grams: spec.grams, nutrients });
      }
      if (!valid || resolved.length < 2) continue;

      const title = language === 'GERMAN' ? tpl.titleDe : tpl.title;
      const subtitle = language === 'GERMAN' ? tpl.subtitleDe : tpl.subtitle;
      const synergy = language === 'GERMAN' ? tpl.synergyNoteDe : tpl.synergyNote;
      const ev = evaluateCandidate(tpl.id, title, subtitle, synergy, tpl.slot, resolved, cap);
      if (ev && (missingNutrients.length === 0 || ev.suggestion.coveredGaps.length > 0)) {
        scored.push(ev);
      }
    }
    return scored.sort((a, b) => b.score - a.score);
  };

  let results = runPass(STRICT_AVOIDED_CAP);
  if (results.length < 2 && avoidedHigh.length > 0) {
    results = runPass(RELAXED_AVOIDED_CAP);
  }

  return {
    missingNutrients,
    avoidedHighNutrients: avoidedHigh,
    suggestions: results.slice(0, maxResults).map((r) => r.suggestion),
  };
}
