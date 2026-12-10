import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, Loader2, Minus, Plus, RefreshCw, Sparkles, X } from 'lucide-react';
import { TopBar } from '../components/UiPrimitives';
import { formatNutrientAmount, localizedMealSlot, NUTRIENT_BY_ID, t } from '../domain/i18n';
import { addProfiles, emptyProfile, mealSlotForNow, scaleProfile } from '../domain/nutritionCalculator';
import type { MealSlot, MealVisionAnalysis, NutrientType } from '../domain/types';
import { analyzeMealPhotoWithGemini, getDemoVisionAnalysis } from '../services/geminiApi';
import { useApp } from '../state/AppContext';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

export const MealVisionView: React.FC<{ onBack: () => void; onLogged: () => void }> = ({ onBack, onLogged }) => {
  const { profile, logMeals, selectedEpochDay, showToast } = useApp();
  const lang = profile.language;

  const [contextNote, setContextNote] = useState('');
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MealVisionAnalysis | null>(null);
  const [slot, setSlot] = useState<MealSlot>(() => mealSlotForNow());
  const [slotOverridden, setSlotOverridden] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const hasKey = profile.geminiApiKey.trim().length > 0 && !profile.forceDemoVision;

  const runAnalysis = async (file: File, note: string) => {
    setLastFile(file);
    if (!slotOverridden) setSlot(mealSlotForNow());
    setAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeMealPhotoWithGemini({
        file,
        apiKey: profile.forceDemoVision ? '' : profile.geminiApiKey,
        speedMode: profile.aiSpeedMode,
        language: lang,
        userContext: note,
      });
      setAnalysis(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Vision analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const exampleHints = [
    t(lang, 'Lentil soup', 'Linsensuppe'),
    t(lang, 'Homemade smoothie', 'Smoothie'),
    t(lang, 'Protein shake', 'Protein-Shake'),
    t(lang, 'Cooked in olive oil', 'Mit Olivenöl'),
  ];

  const currentTotals = analysis
    ? analysis.items
        .filter((i) => i.included)
        .reduce(
          (acc, it) => addProfiles(acc, scaleProfile(it.baseNutrients, it.editedGrams / Math.max(1, it.estimatedGrams))),
          emptyProfile()
        )
    : emptyProfile();

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title={t(lang, 'AI Meal Vision', 'KI-Fotoanalyse')} lang={lang} onBack={onBack} />

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div className="p-4 rounded-3xl bg-nutri-50 dark:bg-nutri-900/35 border border-nutri-200 dark:border-nutri-800 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-nutri-800 dark:text-nutri-200">
            <Sparkles className="w-4 h-4 text-nutri-600" />
            {hasKey
              ? t(lang, 'Gemini AI Vision Active', 'Gemini KI-Fotoanalyse aktiv')
              : t(lang, 'Demo Mode — Paste free Gemini key in Profile', 'Demo-Modus — kostenlosen Gemini-Schlüssel im Profil einfügen')}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t(
              lang,
              'Snap a photo or pick one from your gallery. Add an optional hint below for soups, smoothies, or sauces so the AI identifies hidden ingredients accurately.',
              'Fotografiere deine Mahlzeit oder wähle ein Bild aus der Galerie. Gib optional einen Hinweis für Suppen, Smoothies oder Soßen an, damit die KI versteckte Zutaten genau erkennt.'
            )}
          </p>

          {/* Optional photo context field */}
          <div className="relative">
            <textarea
              rows={2}
              value={contextNote}
              onChange={(e) => setContextNote(e.target.value)}
              disabled={analyzing}
              placeholder={t(
                lang,
                'Optional context (e.g. "This is red lentil soup with carrots")',
                'Optionaler Hinweis (z. B. „Das ist rote Linsensuppe mit Karotten“)'
              )}
              className="w-full px-3.5 py-2.5 pr-9 rounded-2xl border border-nutri-200 dark:border-nutri-700 bg-white dark:bg-slate-900 text-xs"
            />
            {contextNote && (
              <button
                onClick={() => setContextNote('')}
                className="absolute right-2.5 top-2.5 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {exampleHints.map((hint) => (
              <button
                key={hint}
                disabled={analyzing}
                onClick={() =>
                  setContextNote((prev) =>
                    !prev.trim() ? hint : prev.toLowerCase().includes(hint.toLowerCase()) ? prev : `${prev.trim()}, ${hint}`
                  )
                }
                className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-nutri-200 dark:border-nutri-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
              >
                + {hint}
              </button>
            ))}
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) runAnalysis(f, contextNote);
              e.target.value = '';
            }}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) runAnalysis(f, contextNote);
              e.target.value = '';
            }}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              disabled={analyzing}
              onClick={() => cameraInputRef.current?.click()}
              className="py-3 rounded-2xl bg-nutri-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Camera className="w-4 h-4" />
              {t(lang, 'Camera', 'Kamera')}
            </button>
            <button
              disabled={analyzing}
              onClick={() => galleryInputRef.current?.click()}
              className="py-3 rounded-2xl bg-white dark:bg-slate-900 text-nutri-700 dark:text-nutri-300 border border-nutri-300 dark:border-nutri-700 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <ImageIcon className="w-4 h-4" />
              {t(lang, 'Gallery', 'Galerie')}
            </button>
          </div>

          <button
            disabled={analyzing}
            onClick={() => setAnalysis(getDemoVisionAnalysis(lang, null))}
            className="w-full py-2.5 rounded-xl border border-nutri-300 dark:border-nutri-700 text-xs font-semibold text-nutri-800 dark:text-nutri-200"
          >
            {t(lang, 'Try Sample Meal Breakdown (Demo)', 'Beispiel-Analyse testen (Demo)')}
          </button>
        </div>

        {analyzing && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#16201b] flex items-center gap-3 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-nutri-500" />
            <div>
              <div className="font-bold text-xs">{t(lang, 'Analyzing meal ingredients...', 'Analysiere Zutaten...')}</div>
              <div className="text-[11px] text-slate-500">
                {t(lang, 'Estimating portion grams, macros, and micronutrients', 'Schätze Portionsgrößen, Makros & Mikronährstoffe')}
              </div>
            </div>
          </div>
        )}

        {error && <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs">{error}</div>}

        {analysis && (
          <div className="space-y-3">
            <div className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
              {analysis.photoUri && (
                <img src={analysis.photoUri} alt={analysis.mealTitle} className="w-full h-48 object-cover rounded-2xl" />
              )}
              <div>
                <h2 className="font-extrabold text-lg leading-snug">{analysis.mealTitle}</h2>
                <div className="text-[11px] font-semibold text-nutri-600 dark:text-nutri-400">{analysis.modelUsed}</div>
              </div>
              <div className="text-xs font-bold">
                {t(lang, 'Total Selected', 'Auswahl gesamt')}: {Math.round(currentTotals.kcal)} kcal • {t(lang, 'P', 'E')}{' '}
                {Math.round(currentTotals.proteinG)}g {t(lang, 'C', 'KH')} {Math.round(currentTotals.carbsG)}g F{' '}
                {Math.round(currentTotals.fatG)}g
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SLOTS.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSlot(s);
                      setSlotOverridden(true);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      slot === s ? 'bg-nutri-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {localizedMealSlot(s, lang)}
                  </button>
                ))}
              </div>

              {/* Post-capture refine & re-analyze */}
              {lastFile && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500">
                    {t(
                      lang,
                      'Wrong dish or missing ingredients? Describe it and re-analyze this photo:',
                      'Falsches Gericht oder fehlende Zutaten? Beschreibe es und analysiere das Foto erneut:'
                    )}
                  </div>
                  <input
                    value={contextNote}
                    onChange={(e) => setContextNote(e.target.value)}
                    placeholder={t(lang, 'e.g. This is red lentil soup', 'z. B. Das ist rote Linsensuppe')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    disabled={analyzing || !contextNote.trim()}
                    onClick={() => runAnalysis(lastFile, contextNote)}
                    className="w-full py-2.5 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 disabled:opacity-40 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t(lang, 'Re-analyze Photo with Context', 'Foto mit Hinweis neu analysieren')}
                  </button>
                </div>
              )}
            </div>

            {analysis.items.map((item) => {
              const scaled = scaleProfile(item.baseNutrients, item.editedGrams / Math.max(1, item.estimatedGrams));
              const badges = (Object.entries(scaled.micronutrients) as Array<[NutrientType, number]>)
                .filter(([, v]) => v > 0)
                .slice(0, 4);
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={item.included}
                      onChange={() =>
                        setAnalysis((prev) =>
                          prev
                            ? { ...prev, items: prev.items.map((x) => (x.id === item.id ? { ...x, included: !x.included } : x)) }
                            : prev
                        )
                      }
                      className="mt-1 accent-nutri-500 w-4 h-4"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm">{item.name}</div>
                      <div className="text-xs text-slate-500">
                        {t(lang, 'Confidence', 'Sicherheit')} {Math.round(item.confidence * 100)}% • {Math.round(scaled.kcal)} kcal
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pl-6">
                    <span className="text-xs font-bold text-nutri-600 dark:text-nutri-400">
                      Portion: {Math.round(item.editedGrams)} g
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          setAnalysis((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  items: prev.items.map((x) =>
                                    x.id === item.id ? { ...x, editedGrams: Math.max(5, x.editedGrams - 20) } : x
                                  ),
                                }
                              : prev
                          )
                        }
                        className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          setAnalysis((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  items: prev.items.map((x) =>
                                    x.id === item.id ? { ...x, editedGrams: Math.min(2000, x.editedGrams + 20) } : x
                                  ),
                                }
                              : prev
                          )
                        }
                        className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {badges.length > 0 && (
                    <div className="pl-6 text-[11px] text-nutri-700 dark:text-nutri-300">
                      {badges.map(([type, amt]) => `${NUTRIENT_BY_ID[type].shortCode} ${formatNutrientAmount(amt, type)}`).join(' • ')}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              disabled={!analysis.items.some((i) => i.included)}
              onClick={async () => {
                const now = Date.now();
                await logMeals(
                  analysis.items
                    .filter((i) => i.included)
                    .map((it, idx) => ({
                      epochDay: selectedEpochDay,
                      loggedAtMillis: now + idx,
                      mealSlot: slot,
                      foodName: it.name,
                      gramsOrMl: it.editedGrams,
                      unit: 'g',
                      mixSummary: `AI Meal Vision • ${analysis.mealTitle}`,
                      photoUri: analysis.photoUri,
                      nutrients: scaleProfile(it.baseNutrients, it.editedGrams / Math.max(1, it.estimatedGrams)),
                    }))
                );
                showToast(t(lang, 'Logged AI meal breakdown', 'KI-Mahlzeit erfasst'));
                onLogged();
              }}
              className="w-full py-3.5 rounded-2xl bg-nutri-500 disabled:opacity-40 text-white font-bold text-sm shadow-sm"
            >
              {t(lang, `Log Selected Items to ${localizedMealSlot(slot, lang)}`, `Auswahl zu ${localizedMealSlot(slot, lang)} hinzufügen`)}
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
