import React, { useMemo, useState } from 'react';
import { Camera, Plus, QrCode, Search, X } from 'lucide-react';
import { CreateCustomFoodSheet } from '../components/CreateCustomFoodSheet';
import { PortionAndMixSheet } from '../components/PortionAndMixSheet';
import { TopBar } from '../components/UiPrimitives';
import { localizedFoodCategory, localizedFoodName, matchesBilingualQuery, t } from '../domain/i18n';
import type { FoodItem } from '../domain/types';
import { useApp } from '../state/AppContext';

export const LogFoodScreen: React.FC<{
  onOpenProfile: () => void;
  onOpenBarcode: () => void;
  onOpenVision: () => void;
}> = ({ onOpenProfile, onOpenBarcode, onOpenVision }) => {
  const { foods, addFood, logMeals, selectedEpochDay, profile, showToast } = useApp();
  const lang = profile.language;

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const f of foods) set.add(f.category);
    return Array.from(set).sort((a, b) => {
      if (a === 'Scanned Products') return -1;
      if (b === 'Scanned Products') return 1;
      if (a === 'Custom Foods') return -1;
      if (b === 'Custom Foods') return 1;
      return a.localeCompare(b);
    });
  }, [foods]);

  const filtered = useMemo(
    () =>
      foods.filter(
        (f) => (!selectedCategory || f.category === selectedCategory) && matchesBilingualQuery(f, query)
      ),
    [foods, selectedCategory, query]
  );

  return (
    <div className="pb-24">
      <TopBar
        title={t(lang, 'Log Food', 'Lebensmittel erfassen')}
        lang={lang}
        onOpenProfile={onOpenProfile}
        right={
          <button
            onClick={() => setShowCreate(true)}
            className="px-3 py-1.5 rounded-full bg-nutri-100 dark:bg-nutri-900/70 text-nutri-700 dark:text-nutri-300 font-bold text-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            {t(lang, 'Custom', 'Neu')}
          </button>
        }
      />

      <main className="max-w-lg mx-auto px-4 pt-3 space-y-3">
        {/* Fast input tiles */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-2xl bg-nutri-500 text-white flex flex-col items-center justify-center text-center gap-1 shadow-sm">
            <Search className="w-5 h-5" />
            <div className="font-bold text-xs">{t(lang, 'Search', 'Suchen')}</div>
            <div className="text-[10px] opacity-85">
              {foods.length} {t(lang, 'foods', 'Einträge')}
            </div>
          </div>
          <button
            onClick={onOpenBarcode}
            className="p-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/80 dark:border-slate-800 flex flex-col items-center justify-center text-center gap-1 active:scale-95 transition"
          >
            <QrCode className="w-5 h-5 text-nutri-600 dark:text-nutri-400" />
            <div className="font-bold text-xs">{t(lang, 'Scan Barcode', 'Barcode')}</div>
            <div className="text-[10px] text-slate-500">OpenFoodFacts</div>
          </button>
          <button
            onClick={onOpenVision}
            className="p-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/80 dark:border-slate-800 flex flex-col items-center justify-center text-center gap-1 active:scale-95 transition"
          >
            <Camera className="w-5 h-5 text-nutri-600 dark:text-nutri-400" />
            <div className="font-bold text-xs">{t(lang, 'AI Meal', 'KI-Mahlzeit')}</div>
            <div className="text-[10px] text-slate-500">{t(lang, 'Photo & Text', 'Foto & Text')}</div>
          </button>
        </div>

        {/* Bilingual Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'Search foods, drinks, or brands...', 'Lebensmittel, Getränke oder Marken suchen...')}
            className="w-full pl-10 pr-9 py-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/80 dark:border-slate-800 text-sm"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-3 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category filter chips */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
              selectedCategory === null
                ? 'bg-nutri-500 text-white'
                : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t(lang, 'All', 'Alle')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                selectedCategory === cat
                  ? 'bg-nutri-500 text-white'
                  : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {localizedFoodCategory(cat, lang)}
            </button>
          ))}
        </div>

        {/* Food rows */}
        <div className="space-y-2">
          {filtered.map((food) => {
            const microCount = Object.values(food.nutrientsPer100.micronutrients).filter((v) => (v ?? 0) > 0).length;
            return (
              <button
                key={food.id}
                onClick={() => setSelectedFood(food)}
                className="w-full text-left p-3.5 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 active:scale-[0.99] transition"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{localizedFoodName(food.name, lang)}</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {localizedFoodCategory(food.category, lang)}
                    {food.brand ? ` • ${food.brand}` : ''} • {microCount} {t(lang, 'micros', 'Mikros')}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-sm text-nutri-600 dark:text-nutri-400">
                    {Math.round(food.nutrientsPer100.kcal)} kcal
                  </div>
                  <div className="text-[10px] text-slate-400">/ 100 {food.per100Unit}</div>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <PortionAndMixSheet
        food={selectedFood}
        epochDay={selectedEpochDay}
        lang={lang}
        onClose={() => setSelectedFood(null)}
        onLog={async (entry) => {
          await logMeals([entry]);
          showToast(t(lang, 'Meal logged', 'Mahlzeit erfasst'));
        }}
      />

      <CreateCustomFoodSheet
        open={showCreate}
        lang={lang}
        onClose={() => setShowCreate(false)}
        onCreate={async (food) => {
          const saved = await addFood(food);
          showToast(t(lang, `Saved ${saved.name}`, `${saved.name} gespeichert`));
        }}
      />
    </div>
  );
};
