import React, { useState } from 'react';
import { t } from '../domain/i18n';
import type { AppLanguage, FoodItem } from '../domain/types';
import { BottomSheet } from './UiPrimitives';

export const CreateCustomFoodSheet: React.FC<{
  open: boolean;
  initialBarcode?: string | null;
  lang: AppLanguage;
  onClose: () => void;
  onCreate: (food: Omit<FoodItem, 'id'>) => Promise<void>;
}> = ({ open, initialBarcode, lang, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [unit, setUnit] = useState<'g' | 'ml'>('g');
  const [servingGrams, setServingGrams] = useState('100');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [fiber, setFiber] = useState('');
  const [vitC, setVitC] = useState('');
  const [calcium, setCalcium] = useState('');
  const [iron, setIron] = useState('');
  const [magnesium, setMagnesium] = useState('');
  const [potassium, setPotassium] = useState('');

  const num = (v: string) => Math.max(0, Number(v.replace(',', '.')) || 0);

  return (
    <BottomSheet open={open} onClose={onClose} title={t(lang, 'Create Custom Food', 'Eigenes Lebensmittel erstellen')}>
      <div className="space-y-3">
        <input
          placeholder={t(lang, 'Food name (required)', 'Name (erforderlich)')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder={t(lang, 'Brand (optional)', 'Marke (optional)')}
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(['g', 'ml'] as const).map((u) => (
              <button
                key={u}
                onClick={() => setUnit(u)}
                className={`rounded-lg text-xs font-bold ${unit === u ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'}`}
              >
                per 100 {u}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs font-semibold text-slate-500 pt-1">
          {t(lang, `Macros per 100 ${unit}`, `Makros pro 100 ${unit}`)}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" inputMode="decimal" placeholder="kcal" value={kcal} onChange={(e) => setKcal(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Protein (g)', 'Eiweiß (g)')} value={protein} onChange={(e) => setProtein(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Carbs (g)', 'Kohlenhydrate (g)')} value={carbs} onChange={(e) => setCarbs(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Fat (g)', 'Fett (g)')} value={fat} onChange={(e) => setFat(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Fiber (g)', 'Ballaststoffe (g)')} value={fiber} onChange={(e) => setFiber(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, `Serving (${unit})`, `Portion (${unit})`)} value={servingGrams} onChange={(e) => setServingGrams(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
        </div>

        <div className="text-xs font-semibold text-slate-500 pt-1">
          {t(lang, 'Optional Micronutrients (per 100)', 'Optionale Mikronährstoffe (pro 100)')}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" inputMode="decimal" placeholder="Vitamin C (mg)" value={vitC} onChange={(e) => setVitC(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Calcium (mg)', 'Kalzium (mg)')} value={calcium} onChange={(e) => setCalcium(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Iron (mg)', 'Eisen (mg)')} value={iron} onChange={(e) => setIron(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder="Magnesium (mg)" value={magnesium} onChange={(e) => setMagnesium(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <input type="number" inputMode="decimal" placeholder={t(lang, 'Potassium (mg)', 'Kalium (mg)')} value={potassium} onChange={(e) => setPotassium(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
        </div>

        <button
          disabled={!name.trim()}
          onClick={async () => {
            const micros: Record<string, number> = {};
            if (num(vitC) > 0) micros.VITAMIN_C = num(vitC);
            if (num(calcium) > 0) micros.CALCIUM = num(calcium);
            if (num(iron) > 0) micros.IRON = num(iron);
            if (num(magnesium) > 0) micros.MAGNESIUM = num(magnesium);
            if (num(potassium) > 0) micros.POTASSIUM = num(potassium);
            const sg = Math.max(1, num(servingGrams) || 100);
            await onCreate({
              name: name.trim(),
              brand: brand.trim() || null,
              category: 'Custom Foods',
              per100Unit: unit,
              defaultServingLabel: `${Math.round(sg)} ${unit}`,
              defaultServingGrams: sg,
              barcode: initialBarcode || null,
              source: 'CUSTOM',
              nutrientsPer100: {
                kcal: num(kcal),
                proteinG: num(protein),
                carbsG: num(carbs),
                fatG: num(fat),
                fiberG: num(fiber),
                micronutrients: micros,
              },
            });
            setName('');
            setBrand('');
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl bg-nutri-500 disabled:opacity-40 text-white font-bold text-sm"
        >
          {t(lang, 'Save Custom Food', 'Eigenes Lebensmittel speichern')}
        </button>
      </div>
    </BottomSheet>
  );
};
