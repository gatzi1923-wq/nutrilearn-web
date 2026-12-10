import React, { useEffect, useMemo, useState } from 'react';
import { formatNumber, formatNutrientAmount, localizedFoodName, localizedMealSlot, localizedNutrientName, t } from '../domain/i18n';
import { calculateCustomMix, mealSlotForNow, scalePer100 } from '../domain/nutritionCalculator';
import type { AppLanguage, FoodItem, MealLogEntry, MealSlot, NutrientType } from '../domain/types';
import { BottomSheet } from './UiPrimitives';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

export const PortionAndMixSheet: React.FC<{
  food: FoodItem | null;
  epochDay: number;
  lang: AppLanguage;
  onClose: () => void;
  onLog: (entry: Omit<MealLogEntry, 'id'>) => void;
}> = ({ food, epochDay, lang, onClose, onLog }) => {
  const [mode, setMode] = useState<'PORTION' | 'MIX'>('PORTION');
  const [amount, setAmount] = useState('100');
  const [slot, setSlot] = useState<MealSlot>(() => mealSlotForNow());
  const [mixVolume, setMixVolume] = useState('500');
  const [mixRatio, setMixRatio] = useState('60');
  const [mixSalt, setMixSalt] = useState('0');

  useEffect(() => {
    if (!food) return;
    setMode('PORTION');
    setSlot(mealSlotForNow());
    setAmount(formatNumber(food.defaultServingGrams));
    setMixVolume('500');
    setMixRatio('60');
    setMixSalt('0');
  }, [food]);

  const parsedAmount = Math.max(0, Number(amount.replace(',', '.')) || 0);
  const mixCalc = useMemo(() => {
    if (!food) return null;
    return calculateCustomMix(
      food,
      Math.max(0, Number(mixVolume) || 0),
      Math.min(100, Math.max(0, Number(mixRatio) || 0)),
      Math.max(0, Number(mixSalt.replace(',', '.')) || 0)
    );
  }, [food, mixVolume, mixRatio, mixSalt]);

  if (!food) return null;
  const preview = mode === 'PORTION' ? scalePer100(food.nutrientsPer100, parsedAmount) : mixCalc!.nutrients;
  const topMicros = (Object.entries(preview.micronutrients) as Array<[NutrientType, number]>)
    .filter(([, v]) => v > 0)
    .slice(0, 6);

  return (
    <BottomSheet open={Boolean(food)} onClose={onClose} title={localizedFoodName(food.name, lang)}>
      <div className="space-y-4">
        {food.nutrientsPer100.micronutrientNote && (
          <div className="px-3 py-2 rounded-xl bg-nutri-50 dark:bg-nutri-900/40 text-xs text-nutri-700 dark:text-nutri-300">
            {food.nutrientsPer100.micronutrientNote}
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
          <button
            onClick={() => setMode('PORTION')}
            className={`py-2 rounded-xl text-xs font-semibold transition ${
              mode === 'PORTION' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            {t(lang, 'Standard Portion', 'Standardportion')}
          </button>
          <button
            onClick={() => setMode('MIX')}
            className={`py-2 rounded-xl text-xs font-semibold transition ${
              mode === 'MIX' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            {t(lang, 'Custom Mix / Drink', 'Eigener Mix / Drink')}
          </button>
        </div>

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

        {mode === 'PORTION' ? (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500">
              {t(lang, `Amount (${food.per100Unit})`, `Menge (${food.per100Unit})`)}
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent font-semibold"
            />
            <div className="flex gap-2">
              {[50, 100, Math.round(food.defaultServingGrams), 250].map((preset, i) => (
                <button
                  key={`${preset}_${i}`}
                  onClick={() => setAmount(String(preset))}
                  className="flex-1 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                >
                  {preset} {food.per100Unit}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">{t(lang, 'Total (ml)', 'Gesamt (ml)')}</label>
                <input
                  type="number"
                  value={mixVolume}
                  onChange={(e) => setMixVolume(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">{t(lang, 'Base %', 'Anteil %')}</label>
                <input
                  type="number"
                  value={mixRatio}
                  onChange={(e) => setMixRatio(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">{t(lang, 'Salt (g)', 'Salz (g)')}</label>
                <input
                  type="number"
                  step="0.5"
                  value={mixSalt}
                  onChange={(e) => setMixSalt(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              </div>
            </div>
            <p className="text-xs text-slate-500">{mixCalc?.summaryLabel}</p>
          </div>
        )}

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 space-y-2">
          <div className="flex justify-between font-bold text-sm">
            <span>{Math.round(preview.kcal)} kcal</span>
            <span className="text-xs text-slate-500 font-semibold">
              {t(lang, 'P', 'E')} {formatNumber(preview.proteinG)}g • {t(lang, 'C', 'KH')} {formatNumber(preview.carbsG)}g • F{' '}
              {formatNumber(preview.fatG)}g
            </span>
          </div>
          {topMicros.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {topMicros.map(([type, val]) => (
                <span
                  key={type}
                  className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  {localizedNutrientName(type, lang).split(' (')[0]}: {formatNutrientAmount(val, type)}
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          disabled={mode === 'PORTION' ? parsedAmount <= 0 : (mixCalc?.totalVolumeMl ?? 0) <= 0}
          onClick={() => {
            onLog({
              epochDay,
              loggedAtMillis: Date.now(),
              mealSlot: slot,
              foodName: mode === 'PORTION' ? food.name : `${food.name} Mix`,
              foodId: food.id,
              gramsOrMl: mode === 'PORTION' ? parsedAmount : mixCalc!.totalVolumeMl,
              unit: mode === 'PORTION' ? food.per100Unit : 'ml',
              mixSummary: mode === 'MIX' ? mixCalc!.summaryLabel : null,
              nutrients: preview,
            });
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl bg-nutri-500 disabled:opacity-40 text-white font-bold text-sm shadow-sm active:scale-[0.99] transition"
        >
          {t(lang, `Log to ${localizedMealSlot(slot, lang)}`, `Zu ${localizedMealSlot(slot, lang)} hinzufügen`)}
        </button>
      </div>
    </BottomSheet>
  );
};
