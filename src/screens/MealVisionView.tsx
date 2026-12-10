import React, { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, Loader2, Mic, Minus, Plus, RefreshCw, Sparkles, Square, X } from 'lucide-react';
import { TopBar } from '../components/UiPrimitives';
import { formatNutrientAmount, localizedMealSlot, NUTRIENT_BY_ID, t } from '../domain/i18n';
import { addProfiles, emptyProfile, mealSlotForNow, scaleProfile } from '../domain/nutritionCalculator';
import type { MealSlot, MealVisionAnalysis, NutrientType } from '../domain/types';
import {
  analyzeMealDescriptionWithGemini,
  analyzeMealPhotoWithGemini,
  getDemoVisionAnalysis,
  mergeDictatedText,
} from '../services/geminiApi';
import { useApp } from '../state/AppContext';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0?: { transcript?: string };
  }>;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const MealVisionView: React.FC<{ onBack: () => void; onLogged: () => void }> = ({ onBack, onLogged }) => {
  const { profile, logMeals, selectedEpochDay, showToast } = useApp();
  const lang = profile.language;

  const [contextNote, setContextNote] = useState('');
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MealVisionAnalysis | null>(null);
  const [slot, setSlot] = useState<MealSlot>(() => mealSlotForNow());
  const [slotOverridden, setSlotOverridden] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const hasKey = profile.geminiApiKey.trim().length > 0 && !profile.forceDemoVision;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore abort errors on unmount
      }
      recognitionRef.current = null;
    };
  }, []);

  const stopVoiceDictation = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore stop errors
    }
    recognitionRef.current = null;
    setListening(false);
    setInterimTranscript('');
  };

  const toggleVoiceDictation = () => {
    if (analyzing) return;
    if (listening) {
      stopVoiceDictation();
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      descriptionRef.current?.focus();
      showToast(
        t(
          lang,
          'Tap the microphone on your iPhone keyboard to dictate directly.',
          'Tippe auf das Mikrofon deiner iPhone-Tastatur, um direkt zu diktieren.'
        )
      );
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = lang === 'GERMAN' ? 'de-DE' : 'en-US';
      rec.continuous = false;
      rec.interimResults = true;
      rec.onstart = () => {
        setListening(true);
        setInterimTranscript('');
        setError(null);
      };
      rec.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          const text = item?.[0]?.transcript ?? '';
          if (item.isFinal) {
            finalChunk += text;
          } else {
            interimChunk += text;
          }
        }
        if (finalChunk.trim()) {
          setContextNote((prev) => mergeDictatedText(prev, finalChunk));
        }
        setInterimTranscript(interimChunk.trim());
      };
      rec.onerror = (ev) => {
        const code = ev?.error ?? '';
        setListening(false);
        setInterimTranscript('');
        recognitionRef.current = null;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setError(
            t(
              lang,
              'Microphone permission was denied. Allow Microphone access in Safari Settings or use your iPhone keyboard microphone.',
              'Mikrofonzugriff wurde verweigert. Erlaube das Mikrofon in den Safari-Einstellungen oder nutze das Mikrofon deiner iPhone-Tastatur.'
            )
          );
        } else if (code && code !== 'no-speech' && code !== 'aborted') {
          showToast(
            t(
              lang,
              'Voice dictation unavailable right now — you can also use your keyboard microphone.',
              'Spracheingabe gerade nicht verfügbar – du kannst auch das Tastatur-Mikrofon nutzen.'
            )
          );
        }
      };
      rec.onend = () => {
        setListening(false);
        setInterimTranscript('');
        recognitionRef.current = null;
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
      setInterimTranscript('');
      recognitionRef.current = null;
      descriptionRef.current?.focus();
      showToast(
        t(
          lang,
          'Tap the microphone on your iPhone keyboard to dictate directly.',
          'Tippe auf das Mikrofon deiner iPhone-Tastatur, um direkt zu diktieren.'
        )
      );
    }
  };

  const runPhotoAnalysis = async (file: File, note: string) => {
    stopVoiceDictation();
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

  const runDescriptionAnalysis = async (note: string) => {
    const cleaned = note.trim();
    if (!cleaned) return;
    stopVoiceDictation();
    setLastFile(null);
    if (!slotOverridden) setSlot(mealSlotForNow());
    setAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeMealDescriptionWithGemini({
        description: cleaned,
        apiKey: profile.forceDemoVision ? '' : profile.geminiApiKey,
        speedMode: profile.aiSpeedMode,
        language: lang,
      });
      setAnalysis(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Meal estimation failed');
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
      <TopBar title={t(lang, 'AI Meal Analyzer', 'KI-Mahlzeitenanalyse')} lang={lang} onBack={onBack} />

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div className="p-4 rounded-3xl bg-nutri-50 dark:bg-nutri-900/35 border border-nutri-200 dark:border-nutri-800 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-nutri-800 dark:text-nutri-200">
            <Sparkles className="w-4 h-4 text-nutri-600" />
            {hasKey
              ? t(lang, 'Gemini AI Active', 'Gemini KI aktiv')
              : t(lang, 'Demo Mode — Paste free Gemini key in Profile', 'Demo-Modus — kostenlosen Gemini-Schlüssel im Profil einfügen')}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t(
              lang,
              'Type or dictate what you ate for an instant AI estimate — no photo needed. Or pair your description with a photo from your camera or gallery for extra accuracy.',
              'Schreibe oder diktiere, was du gegessen hast – auch ganz ohne Foto. Oder kombiniere die Beschreibung mit einem Foto für noch höhere Genauigkeit.'
            )}
          </p>

          {/* Meal description field with voice dictation */}
          <div className="space-y-1.5">
            <div className="relative">
              <textarea
                ref={descriptionRef}
                rows={3}
                value={contextNote}
                onChange={(e) => setContextNote(e.target.value)}
                disabled={analyzing}
                placeholder={t(
                  lang,
                  'Describe your meal (works with or without a photo) — e.g. "Bowl of red lentil soup, 2 slices of sourdough bread, glass of orange juice"',
                  'Mahlzeit beschreiben (mit oder ohne Foto) – z. B. „Schüssel rote Linsensuppe, 2 Scheiben Sauerteigbrot, Glas Orangensaft“'
                )}
                className="w-full px-3.5 py-2.5 pr-16 rounded-2xl border border-nutri-200 dark:border-nutri-700 bg-white dark:bg-slate-900 text-xs"
              />
              <div className="absolute right-2 top-2 flex items-center gap-0.5">
                {contextNote && (
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => setContextNote('')}
                    aria-label={t(lang, 'Clear description', 'Beschreibung löschen')}
                    className="p-1.5 rounded-full text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={toggleVoiceDictation}
                  aria-label={
                    listening
                      ? t(lang, 'Stop dictation', 'Diktat stoppen')
                      : t(lang, 'Dictate meal description', 'Mahlzeit einsprechen')
                  }
                  className={`p-1.5 rounded-full transition ${
                    listening
                      ? 'bg-rose-500 text-white animate-pulse shadow-sm'
                      : 'text-nutri-600 dark:text-nutri-400 hover:bg-nutri-100 dark:hover:bg-nutri-900/60'
                  }`}
                >
                  {listening ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {listening && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                <span className="truncate">
                  {interimTranscript || t(lang, 'Listening… speak what you ate (tap Stop when done)', 'Hört zu… sprich deine Mahlzeit ein (zum Beenden tippen)')}
                </span>
              </div>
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

          <button
            disabled={analyzing || !contextNote.trim()}
            onClick={() => runDescriptionAnalysis(contextNote)}
            className="w-full py-3 rounded-2xl bg-nutri-500 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            {t(lang, 'Estimate Meal from Description', 'Mahlzeit aus Beschreibung schätzen')}
          </button>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) runPhotoAnalysis(f, contextNote);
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
              if (f) runPhotoAnalysis(f, contextNote);
              e.target.value = '';
            }}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              disabled={analyzing}
              onClick={() => cameraInputRef.current?.click()}
              className="py-3 rounded-2xl bg-white dark:bg-slate-900 text-nutri-700 dark:text-nutri-300 border border-nutri-300 dark:border-nutri-700 font-bold text-xs flex items-center justify-center gap-1.5"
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
            onClick={() => {
              setLastFile(null);
              setAnalysis(getDemoVisionAnalysis(lang, null));
            }}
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

              {/* Post-analysis refine & re-analyze (works for both photo & text-only) */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-[11px] font-semibold text-slate-500">
                  {lastFile
                    ? t(
                        lang,
                        'Wrong dish or missing ingredients? Describe or dictate changes and re-analyze this photo:',
                        'Falsches Gericht oder fehlende Zutaten? Beschreibe oder diktiere Ergänzungen und analysiere das Foto erneut:'
                      )
                    : t(
                        lang,
                        'Missing details or different portion? Edit or dictate updates and re-analyze:',
                        'Fehlende Details oder andere Portion? Bearbeite oder diktiere Ergänzungen und analysiere erneut:'
                      )}
                </div>
                <div className="relative">
                  <input
                    value={contextNote}
                    onChange={(e) => setContextNote(e.target.value)}
                    disabled={analyzing}
                    placeholder={t(lang, 'e.g. This is red lentil soup with oat milk', 'z. B. Rote Linsensuppe mit Hafermilch')}
                    className="w-full px-3 py-2 pr-16 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                    {contextNote && (
                      <button
                        type="button"
                        disabled={analyzing}
                        onClick={() => setContextNote('')}
                        aria-label={t(lang, 'Clear description', 'Beschreibung löschen')}
                        className="p-1 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={analyzing}
                      onClick={toggleVoiceDictation}
                      aria-label={
                        listening
                          ? t(lang, 'Stop dictation', 'Diktat stoppen')
                          : t(lang, 'Dictate meal description', 'Mahlzeit einsprechen')
                      }
                      className={`p-1 rounded-full transition ${
                        listening ? 'bg-rose-500 text-white animate-pulse' : 'text-nutri-600 dark:text-nutri-400'
                      }`}
                    >
                      {listening ? <Square className="w-3 h-3 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <button
                  disabled={analyzing || !contextNote.trim()}
                  onClick={() => (lastFile ? runPhotoAnalysis(lastFile, contextNote) : runDescriptionAnalysis(contextNote))}
                  className="w-full py-2.5 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 disabled:opacity-40 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {lastFile
                    ? t(lang, 'Re-analyze Photo with Context', 'Foto mit Hinweis neu analysieren')
                    : t(lang, 'Re-analyze Description', 'Beschreibung neu analysieren')}
                </button>
              </div>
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
                      mixSummary: `${analysis.photoUri ? 'AI Meal Vision' : 'AI Meal Estimate'} • ${analysis.mealTitle}`,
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
