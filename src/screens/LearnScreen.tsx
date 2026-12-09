import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Search } from 'lucide-react';
import { ENCYCLOPEDIA_DE, ENCYCLOPEDIA_EN } from '../data/generated/encyclopedia';
import { TopBar } from '../components/UiPrimitives';
import { localizedCategoryLabel, localizedNutrientName, NUTRIENT_BY_ID, t } from '../domain/i18n';
import type { NutrientCategory, NutrientType } from '../domain/types';
import { useApp } from '../state/AppContext';

const CATEGORIES: NutrientCategory[] = ['VITAMINS', 'MINERALS_ELECTROLYTES', 'TRACE_ELEMENTS'];

export const LearnScreen: React.FC<{
  onOpenProfile: () => void;
  onOpenNutrient: (type: NutrientType) => void;
}> = ({ onOpenProfile, onOpenNutrient }) => {
  const { profile, progress } = useApp();
  const lang = profile.language;
  const articles = lang === 'GERMAN' ? ENCYCLOPEDIA_DE : ENCYCLOPEDIA_EN;

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<NutrientCategory | null>(null);

  const masteredCount = Object.values(progress).filter((p) => p.isMastered).length;
  const filtered = articles.filter((a) => {
    const def = NUTRIENT_BY_ID[a.type];
    if (catFilter && def.category !== catFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      def.displayName.toLowerCase().includes(q) ||
      def.displayNameDe.toLowerCase().includes(q) ||
      a.tagline.toLowerCase().includes(q)
    );
  });

  return (
    <div className="pb-24">
      <TopBar title={t(lang, 'Learning Hub', 'Wissens-Hub')} lang={lang} onOpenProfile={onOpenProfile} />

      <main className="max-w-lg mx-auto px-4 pt-3 space-y-3.5">
        <div className="p-4 rounded-3xl bg-nutri-50 dark:bg-nutri-900/40 border border-nutri-200 dark:border-nutri-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold text-sm">
              <BookOpen className="w-4 h-4 text-nutri-600" />
              {t(lang, 'Micronutrient Mastery', 'Mikronährstoff-Wissen')}
            </span>
            <span className="font-extrabold text-sm text-nutri-700 dark:text-nutri-300">{masteredCount} / 24</span>
          </div>
          <div className="h-2 rounded-full bg-white/80 dark:bg-slate-900 overflow-hidden">
            <div className="h-full rounded-full bg-nutri-500 transition-all" style={{ width: `${(masteredCount / 24) * 100}%` }} />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t(
              lang,
              'Read absorption science & pass each quick quiz to master all 24 essential micronutrients.',
              'Lies die Aufnahme-Wissenschaft & bestehe jedes kurze Quiz, um alle 24 Mikronährstoffe zu meistern.'
            )}
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'Search vitamins, minerals, functions...', 'Vitamine, Mineralstoffe oder Funktionen suchen...')}
            className="w-full pl-10 pr-3 py-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/80 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setCatFilter(null)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
              catFilter === null ? 'bg-nutri-500 text-white' : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t(lang, 'All (24)', 'Alle (24)')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCatFilter(catFilter === c ? null : c)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                catFilter === c ? 'bg-nutri-500 text-white' : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {localizedCategoryLabel(c, lang)}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filtered.map((art) => {
            const mastered = Boolean(progress[art.type]?.isMastered);
            return (
              <button
                key={art.type}
                onClick={() => onOpenNutrient(art.type)}
                className="w-full text-left p-3.5 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 active:scale-[0.99] transition"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm">{localizedNutrientName(art.type, lang)}</div>
                  <div className="text-xs text-slate-500 line-clamp-2 mt-0.5">{art.tagline}</div>
                </div>
                {mastered && <CheckCircle2 className="w-5 h-5 text-nutri-500 shrink-0" />}
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
