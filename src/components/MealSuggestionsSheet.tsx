import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { localizedFoodName, localizedMealSlot, NUTRIENT_BY_ID, t } from '../domain/i18n';
import { mealSlotForNow } from '../domain/nutritionCalculator';
import type {
  AiSpeedMode,
  AppLanguage,
  CompleteMealSuggestion,
  DailyNutritionSummary,
  MealSlot,
  MealSuggestionResult,
} from '../domain/types';
import { generateAiChefMeals } from '../services/geminiApi';
import { BottomSheet } from './UiPrimitives';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

export const MealSuggestionsSheet: React.FC<{
  open: boolean;
  result: MealSuggestionResult;
  summary: DailyNutritionSummary;
  geminiApiKey: string;
  aiSpeedMode: AiSpeedMode;
  lang: AppLanguage;
  onClose: () => void;
  onOpenProfile: () => void;
  onLogMeal: (suggestion: CompleteMealSuggestion, slot: MealSlot) => void;
}> = ({ open, result, summary, geminiApiKey, aiSpeedMode, lang, onClose, onOpenProfile, onLogMeal }) => {
  const [slot, setSlot] = useState<MealSlot>(() => mealSlotForNow());
  const [note, setNote] = useState('');
  const [aiMeals, setAiMeals] = useState<CompleteMealSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasKey = geminiApiKey.trim().length > 0;

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const meals = await generateAiChefMeals({
        apiKey: geminiApiKey,
        speedMode: aiSpeedMode,
        language: lang,
        summary,
        missingNutrients: result.missingNutrients,
        avoidedHighNutrients: result.avoidedHighNutrients,
        preferredSlot: slot,
        userNote: note,
      });
      setAiMeals(meals);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={t(lang, 'Complete Meal Gap-Filler', 'Smarte Mahlzeiten-Vorschläge')}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {SLOTS.map((s) => (
            <button
              key={s}
              onClick={() => setSlot(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                slot === s ? 'bg-nutri-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {localizedMealSlot(s, lang)}
            </button>
          ))}
        </div>

        {/* Gemini AI Chef box */}
        <div className="p-3.5 rounded-2xl bg-nutri-50 dark:bg-nutri-900/35 border border-nutri-200 dark:border-nutri-800 space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-sm text-nutri-800 dark:text-nutri-200">
            <Sparkles className="w-4 h-4 text-nutri-600" />
            {t(lang, 'Gemini AI Chef', 'Gemini KI-Koch')}
          </div>
          {hasKey ? (
            <>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t(lang, 'Optional preference (e.g. vegetarian, quick 15m)', 'Optionaler Wunsch (z. B. vegetarisch, schnell 15 Min.)')}
                className="w-full px-3 py-2 rounded-xl border border-nutri-200 dark:border-nutri-700 bg-white dark:bg-slate-900 text-xs"
              />
              <button
                disabled={loading}
                onClick={handleGenerate}
                className="w-full py-2.5 rounded-xl bg-nutri-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {t(lang, 'Generate Custom AI Recipes', 'KI-Rezepte für meine Lücken erstellen')}
              </button>
              {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t(
                  lang,
                  'Add your free Google AI Studio key in Profile to generate personalized recipes tailored to your exact micronutrient gaps.',
                  'Füge deinen kostenlosen Google AI Studio-Schlüssel im Profil ein, um individuelle KI-Rezepte für deine Lücken zu generieren.'
                )}
              </p>
              <button
                onClick={() => {
                  onClose();
                  onOpenProfile();
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-nutri-700 dark:text-nutri-300 font-semibold text-xs border border-nutri-300 dark:border-nutri-700"
              >
                {t(lang, 'Open Profile Settings', 'Profil öffnen')}
              </button>
            </div>
          )}
        </div>

        {[...aiMeals, ...result.suggestions].map((sug) => (
          <div key={sug.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-sm leading-snug">{sug.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{sug.subtitle}</div>
              </div>
              {sug.isAiGenerated && (
                <span className="px-2 py-0.5 rounded-full bg-nutri-100 dark:bg-nutri-900 text-nutri-700 dark:text-nutri-300 text-[10px] font-bold shrink-0">
                  AI
                </span>
              )}
            </div>

            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {Math.round(sug.totalNutrients.kcal)} kcal • {t(lang, 'P', 'E')} {Math.round(sug.totalNutrients.proteinG)}g •{' '}
              {t(lang, 'C', 'KH')} {Math.round(sug.totalNutrients.carbsG)}g • F {Math.round(sug.totalNutrients.fatG)}g
            </div>

            <div className="flex flex-wrap gap-1">
              {sug.coveredGaps.map((g) => (
                <span
                  key={g.type}
                  className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold"
                >
                  +{Math.round(g.percentOfRdaAdded)}% {NUTRIENT_BY_ID[g.type].shortCode}
                </span>
              ))}
            </div>

            <ul className="text-xs text-slate-500 space-y-0.5">
              {sug.ingredients.map((ing, i) => (
                <li key={i}>
                  • {Math.round(ing.grams)} {ing.food.per100Unit} {localizedFoodName(ing.food.name, lang)}
                </li>
              ))}
            </ul>

            {sug.synergyNote && <p className="text-[11px] italic text-nutri-700 dark:text-nutri-300">{sug.synergyNote}</p>}

            <button
              onClick={() => {
                onLogMeal(sug, slot);
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-nutri-500 text-white font-semibold text-xs"
            >
              {t(lang, `Log Complete Meal (${localizedMealSlot(slot, lang)})`, `Mahlzeit erfassen (${localizedMealSlot(slot, lang)})`)}
            </button>
          </div>
        ))}
      </div>
    </BottomSheet>
  );
};
