import React, { useEffect, useMemo, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import {
  ALL_NUTRIENT_TYPES,
  formatNumber,
  formatNutrientAmount,
  localizedFoodName,
  localizedMealSlot,
  localizedNutrientName,
  t,
} from '../domain/i18n';
import { amountOf, rdaFor, rescaleMealEntry } from '../domain/nutritionCalculator';
import type { AppLanguage, DailyTargets, MealLogEntry, MealSlot, NutrientProfile, NutrientType } from '../domain/types';
import { BottomSheet } from './UiPrimitives';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

export const EditLoggedMealSheet: React.FC<{
  entry: MealLogEntry | null;
  dailyTargets: DailyTargets;
  dayTotals: NutrientProfile;
  lang: AppLanguage;
  onClose: () => void;
  onSave: (updated: MealLogEntry) => void;
  onDelete: (id: number) => void;
  onOpenNutrient: (type: NutrientType) => void;
}> = ({ entry, dailyTargets, dayTotals, lang, onClose, onSave, onDelete, onOpenNutrient }) => {
  const initialName = entry ? localizedFoodName(entry.foodName, lang) : '';
  const [nameText, setNameText] = useState(initialName);
  const [amountText, setAmountText] = useState(entry ? formatNumber(entry.gramsOrMl) : '100');
  const [slot, setSlot] = useState<MealSlot>(entry?.mealSlot ?? 'LUNCH');

  useEffect(() => {
    if (!entry) return;
    setNameText(localizedFoodName(entry.foodName, lang));
    setAmountText(formatNumber(entry.gramsOrMl));
    setSlot(entry.mealSlot);
  }, [entry, lang]);

  const parsedAmount = Math.max(0, Number(amountText.replace(',', '.')) || 0);

  const preview = useMemo(() => {
    if (!entry) return null;
    const finalName = nameText.trim() === initialName ? entry.foodName : nameText.trim();
    return rescaleMealEntry(entry, parsedAmount, slot, finalName);
  }, [entry, parsedAmount, slot, nameText, initialName]);

  const microContributions = useMemo(() => {
    if (!preview) return [];
    return ALL_NUTRIENT_TYPES.map((type) => {
      const amount = amountOf(preview.nutrients, type);
      if (amount <= 0) return null;
      const rda = Math.max(0.001, rdaFor(dailyTargets, type));
      const pctOfRda = (amount / rda) * 100;
      return { type, amount, pctOfRda };
    })
      .filter((x): x is { type: NutrientType; amount: number; pctOfRda: number } => x !== null)
      .sort((a, b) => b.pctOfRda - a.pctOfRda);
  }, [preview, dailyTargets]);

  if (!entry || !preview) return null;
  const n = preview.nutrients;
  const kcalPct = dailyTargets.kcal > 0 ? Math.round((n.kcal / dailyTargets.kcal) * 100) : 0;

  return (
    <BottomSheet open={Boolean(entry)} onClose={onClose} title={t(lang, 'Edit Logged Product', 'Eintrag bearbeiten')}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">{t(lang, 'Product Name', 'Produktname')}</label>
          <input
            value={nameText}
            onChange={(e) => setNameText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 mb-1.5">{t(lang, 'Meal Slot', 'Mahlzeit')}</div>
          <div className="flex flex-wrap gap-1.5">
            {SLOTS.map((s) => (
              <button
                key={s}
                onClick={() => setSlot(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  slot === s
                    ? 'bg-nutri-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {localizedMealSlot(s, lang)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-500">
            {t(lang, `Amount (${entry.unit})`, `Menge (${entry.unit})`)}
          </label>
          <input
            type="number"
            inputMode="decimal"
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-semibold"
          />
          <div className="grid grid-cols-4 gap-2">
            {[-50, -20, 20, 50].map((d) => (
              <button
                key={d}
                onClick={() => setAmountText(formatNumber(Math.max(1, parsedAmount + d)))}
                className="py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition"
              >
                {d > 0 ? `+${d}` : d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            onClick={() => onDelete(entry.id)}
            className="flex-1 py-3 rounded-2xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-semibold text-sm flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            {t(lang, 'Delete', 'Löschen')}
          </button>
          <button
            disabled={parsedAmount <= 0}
            onClick={() => onSave(preview)}
            className="flex-[1.5] py-3 rounded-2xl bg-nutri-500 disabled:opacity-40 text-white font-semibold text-sm flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Check className="w-4 h-4" />
            {t(lang, 'Save Changes', 'Speichern')}
          </button>
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        <div className="space-y-3">
          <h3 className="font-bold text-sm">{t(lang, 'Contribution to Daily Nutrients', 'Beitrag zu deinen Tageswerten')}</h3>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 space-y-2.5">
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold">{t(lang, 'Calories', 'Kalorien')}</span>
              <span className="font-bold text-nutri-600 dark:text-nutri-400">
                {Math.round(n.kcal)} kcal ({kcalPct}% {t(lang, 'of goal', 'vom Ziel')})
              </span>
            </div>
            {[
              { label: t(lang, 'Protein', 'Eiweiß'), amt: n.proteinG, tgt: dailyTargets.proteinG, cls: 'bg-emerald-500' },
              { label: t(lang, 'Carbs', 'Kohlenhydrate'), amt: n.carbsG, tgt: dailyTargets.carbsG, cls: 'bg-amber-500' },
              { label: t(lang, 'Fat', 'Fett'), amt: n.fatG, tgt: dailyTargets.fatG, cls: 'bg-sky-500' },
              ...(n.fiberG > 0
                ? [{ label: t(lang, 'Fiber', 'Ballaststoffe'), amt: n.fiberG, tgt: dailyTargets.fiberG, cls: 'bg-teal-500' }]
                : []),
            ].map((row) => {
              const pct = row.tgt > 0 ? Math.round((row.amt / row.tgt) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">{row.label}</span>
                    <span className="font-semibold">
                      {formatNumber(row.amt)}g ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${row.cls}`} style={{ width: `${Math.min(100, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {microContributions.length === 0 ? (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-500">
              {t(
                lang,
                'No micronutrient values recorded for this product.',
                'Für dieses Produkt sind keine Mikronährstoffwerte hinterlegt.'
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-nutri-600 dark:text-nutri-400">
                {t(
                  lang,
                  `Micronutrients Contributed (${microContributions.length}) — tap any to learn`,
                  `Beigesteuerte Mikronährstoffe (${microContributions.length}) – tippen für Details`
                )}
              </div>
              {microContributions.map(({ type, amount, pctOfRda }) => {
                const adjDayTotal = Math.max(amount, amountOf(dayTotals, type) - amountOf(entry.nutrients, type) + amount);
                const sharePct = adjDayTotal > 0 ? Math.min(100, Math.round((amount / adjDayTotal) * 100)) : 0;
                return (
                  <button
                    key={type}
                    onClick={() => onOpenNutrient(type)}
                    className="w-full text-left p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition space-y-1.5"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold">{localizedNutrientName(type, lang)}</span>
                      <span className="font-bold text-nutri-600 dark:text-nutri-400">
                        +{Math.round(pctOfRda)}% {t(lang, 'RDA', 'Bedarf')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>{formatNutrientAmount(amount, type)}</span>
                      <span>
                        {t(lang, `${sharePct}% of today's total`, `${sharePct} % deines Tageswerts`)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pctOfRda >= 25 ? 'bg-nutri-500' : 'bg-emerald-400'}`}
                        style={{ width: `${Math.min(100, pctOfRda)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
