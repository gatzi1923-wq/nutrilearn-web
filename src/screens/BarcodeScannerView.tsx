import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, Check, Loader2, Search, Sparkles } from 'lucide-react';
import { CreateCustomFoodSheet } from '../components/CreateCustomFoodSheet';
import { PortionAndMixSheet } from '../components/PortionAndMixSheet';
import { BottomSheet, TopBar } from '../components/UiPrimitives';
import { localizedFoodName, matchesBilingualQuery, t } from '../domain/i18n';
import type { FoodItem } from '../domain/types';
import {
  applyAiMicronutrientEstimate,
  applyManualBaseFoodMatch,
  isNonNutritiveNote,
  isStaleUnenriched,
} from '../services/enrichmentEngine';
import { estimateMicronutrientsWithGemini } from '../services/geminiApi';
import { fetchOpenFoodFactsProduct } from '../services/openFoodFacts';
import { useApp } from '../state/AppContext';

export const BarcodeScannerView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { foods, addFood, logMeals, selectedEpochDay, profile, showToast } = useApp();
  const lang = profile.language;

  const [manualCode, setManualCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [foundFood, setFoundFood] = useState<FoodItem | null>(null);
  const [notFoundCode, setNotFoundCode] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [showPortionSheet, setShowPortionSheet] = useState(false);
  const [showBaseMatchSheet, setShowBaseMatchSheet] = useState(false);
  const [baseMatchQuery, setBaseMatchQuery] = useState('');
  const [showCustomCreate, setShowCustomCreate] = useState(false);
  const [aiEstimating, setAiEstimating] = useState(false);
  const hasGeminiKey = profile.geminiApiKey.trim().length > 0;

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const busyRef = useRef(false);

  const stopCamera = async () => {
    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }
      scannerRef.current?.clear();
    } catch {
      // ignore cleanup errors
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleLookup = async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code || busyRef.current) return;
    busyRef.current = true;
    await stopCamera();
    setLoading(true);
    setLookupError(null);
    setNotFoundCode(null);
    setFoundFood(null);

    try {
      // Check local catalog first (offline-first, upgrading stale Label-only items)
      const existing = foods.find((f) => f.barcode === code);
      if (existing && !isStaleUnenriched(existing)) {
        setFoundFood(existing);
        return;
      }

      const fetched = await fetchOpenFoodFactsProduct(code);
      if (!fetched) {
        if (existing) {
          setFoundFood(existing);
        } else {
          setNotFoundCode(code);
        }
        return;
      }

      // Automatic Gemini AI fallback when key is configured and offline Stages A-D still yielded <= 2 micros
      let candidate: Omit<FoodItem, 'id'> = fetched;
      if (
        hasGeminiKey &&
        Object.keys(candidate.nutrientsPer100.micronutrients).length <= 2 &&
        !isNonNutritiveNote(candidate.nutrientsPer100.micronutrientNote)
      ) {
        try {
          const aiMicros = await estimateMicronutrientsWithGemini({
            food: candidate,
            apiKey: profile.geminiApiKey,
          });
          if (Object.keys(aiMicros).length > 0) {
            const merged = applyAiMicronutrientEstimate({ ...candidate, id: 0 }, aiMicros);
            const { id: _id, ...rest } = merged;
            candidate = rest;
          }
        } catch {
          // Graceful offline/API fallback
        }
      }

      // Automatically save scanned product into searchable foods database (deduplicated by barcode)
      const saved = await addFood(candidate);
      setFoundFood(saved);
      showToast(t(lang, 'Saved to Scanned Products', 'Unter „Gescannte Produkte“ gespeichert'));
    } catch (e) {
      setLookupError(e instanceof Error ? e.message : t(lang, 'Network lookup failed', 'Netzwerkfehler'));
    } finally {
      setLoading(false);
      busyRef.current = false;
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(true);
    setTimeout(async () => {
      try {
        const scanner = new Html5Qrcode('nutri-barcode-reader');
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 150 } },
          (decodedText) => {
            handleLookup(decodedText);
          },
          () => {}
        );
      } catch (e) {
        setCameraActive(false);
        setCameraError(
          t(
            lang,
            'Camera unavailable (check Safari camera permission). You can still type the barcode below.',
            'Kamera nicht verfügbar (Safari-Kameraberechtigung prüfen). Du kannst den Barcode auch unten eingeben.'
          )
        );
      }
    }, 100);
  };

  const matchCandidates = foods.filter((f) => f.source === 'SEEDED' && matchesBilingualQuery(f, baseMatchQuery)).slice(0, 30);

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title={t(lang, 'Barcode Scanner', 'Barcode-Scanner')} lang={lang} onBack={onBack} />
      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          {cameraActive ? (
            <div className="space-y-2">
              <div id="nutri-barcode-reader" className="w-full rounded-2xl overflow-hidden bg-black min-h-[240px]" />
              <button
                onClick={stopCamera}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                {t(lang, 'Stop Camera', 'Kamera stoppen')}
              </button>
            </div>
          ) : (
            <button
              onClick={startCamera}
              className="w-full py-4 rounded-2xl bg-nutri-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
            >
              <Camera className="w-5 h-5" />
              {t(lang, 'Start Rear Camera Scanner', 'Rückkamera-Scanner starten')}
            </button>
          )}

          {cameraError && <p className="text-xs text-amber-600 dark:text-amber-400">{cameraError}</p>}

          <div className="flex gap-2">
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              inputMode="numeric"
              placeholder={t(lang, 'Or type EAN / UPC barcode...', 'Oder EAN / Barcode eingeben...')}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
            <button
              onClick={() => handleLookup(manualCode)}
              disabled={!manualCode.trim() || loading}
              className="px-4 rounded-xl bg-nutri-100 dark:bg-nutri-900/70 text-nutri-700 dark:text-nutri-300 font-bold text-xs disabled:opacity-40"
            >
              {t(lang, 'Lookup', 'Suchen')}
            </button>
          </div>
        </div>

        {loading && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#16201b] flex items-center gap-3 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-nutri-500" />
            {t(lang, 'Looking up OpenFoodFacts & enriching micronutrients...', 'Suche auf OpenFoodFacts & berechne Mikronährstoffe...')}
          </div>
        )}

        {lookupError && <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs">{lookupError}</div>}

        {notFoundCode && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2.5">
            <div className="text-sm font-bold">{t(lang, `Barcode ${notFoundCode} not found`, `Barcode ${notFoundCode} nicht gefunden`)}</div>
            <button
              onClick={() => setShowCustomCreate(true)}
              className="px-4 py-2 rounded-xl bg-nutri-500 text-white text-xs font-bold"
            >
              {t(lang, 'Create Custom Food for Barcode', 'Eigenes Lebensmittel anlegen')}
            </button>
          </div>
        )}

        {foundFood && (
          <div className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-nutri-200 dark:border-nutri-800 space-y-3">
            <div>
              <div className="text-[11px] font-bold uppercase text-nutri-600 dark:text-nutri-400">
                {foundFood.brand || t(lang, 'Scanned Product', 'Gescanntes Produkt')}
              </div>
              <h3 className="text-lg font-extrabold">{foundFood.name}</h3>
              <p className="text-xs text-slate-500">
                {Math.round(foundFood.nutrientsPer100.kcal)} kcal / 100{foundFood.per100Unit} •{' '}
                {t(lang, 'P', 'E')} {Math.round(foundFood.nutrientsPer100.proteinG)}g • {t(lang, 'C', 'KH')}{' '}
                {Math.round(foundFood.nutrientsPer100.carbsG)}g • F {Math.round(foundFood.nutrientsPer100.fatG)}g
              </p>
            </div>

            {foundFood.nutrientsPer100.micronutrientNote && (
              <div className="px-3 py-2 rounded-xl bg-nutri-50 dark:bg-nutri-900/40 text-xs text-nutri-700 dark:text-nutri-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {foundFood.nutrientsPer100.micronutrientNote} (
                  {Object.keys(foundFood.nutrientsPer100.micronutrients).length} {t(lang, 'micros', 'Mikros')})
                </span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                disabled={aiEstimating}
                onClick={() => setShowBaseMatchSheet(true)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40"
              >
                {hasGeminiKey ? t(lang, 'Match Base', 'Basis wählen') : t(lang, 'Match Base Food', 'Basislebensmittel zuordnen')}
              </button>
              {hasGeminiKey && (
                <button
                  disabled={aiEstimating}
                  onClick={async () => {
                    setAiEstimating(true);
                    try {
                      const aiMicros = await estimateMicronutrientsWithGemini({
                        food: foundFood,
                        apiKey: profile.geminiApiKey,
                      });
                      const upgraded = applyAiMicronutrientEstimate(foundFood, aiMicros);
                      const saved = await addFood(upgraded);
                      setFoundFood(saved);
                      showToast(
                        t(
                          lang,
                          `Gemini AI estimated ${Object.keys(saved.nutrientsPer100.micronutrients).length} micros`,
                          `Gemini KI schätzte ${Object.keys(saved.nutrientsPer100.micronutrients).length} Mikros`
                        )
                      );
                    } catch (e) {
                      showToast(e instanceof Error ? e.message : 'AI error');
                    } finally {
                      setAiEstimating(false);
                    }
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  {aiEstimating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {t(lang, 'Estimate with AI', 'Mit KI schätzen')}
                </button>
              )}
            </div>

            <button
              onClick={() => setShowPortionSheet(true)}
              className="w-full py-3 rounded-xl bg-nutri-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Check className="w-4 h-4" />
              {t(lang, 'Log Product', 'Erfassen')}
            </button>
          </div>
        )}
      </main>

      <PortionAndMixSheet
        food={showPortionSheet ? foundFood : null}
        epochDay={selectedEpochDay}
        lang={lang}
        onClose={() => setShowPortionSheet(false)}
        onLog={async (entry) => {
          await logMeals([entry]);
          showToast(t(lang, 'Logged scanned product', 'Gescanntes Produkt erfasst'));
          onBack();
        }}
      />

      <BottomSheet
        open={showBaseMatchSheet}
        onClose={() => setShowBaseMatchSheet(false)}
        title={t(lang, 'Match Base Food Micronutrients', 'Mikronährstoffe von Basis übernehmen')}
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={baseMatchQuery}
              onChange={(e) => setBaseMatchQuery(e.target.value)}
              placeholder={t(lang, 'Search base food (e.g. Coconut Water, Yogurt)...', 'Basis suchen (z. B. Kokoswasser, Joghurt)...')}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div className="space-y-1.5">
            {matchCandidates.map((ref) => (
              <button
                key={ref.id}
                onClick={async () => {
                  if (!foundFood) return;
                  const enriched = applyManualBaseFoodMatch(foundFood, ref);
                  const saved = await addFood(enriched);
                  setFoundFood(saved);
                  setShowBaseMatchSheet(false);
                  showToast(t(lang, `Matched to ${ref.name}`, `Mit ${localizedFoodName(ref.name, lang)} verknüpft`));
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium"
              >
                {localizedFoodName(ref.name, lang)}
              </button>
            ))}
          </div>
        </div>
      </BottomSheet>

      <CreateCustomFoodSheet
        open={showCustomCreate}
        initialBarcode={notFoundCode}
        lang={lang}
        onClose={() => setShowCustomCreate(false)}
        onCreate={async (food) => {
          const saved = await addFood(food);
          setNotFoundCode(null);
          setFoundFood(saved);
        }}
      />
    </div>
  );
};
