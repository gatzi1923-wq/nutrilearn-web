import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lightbulb, Plus } from 'lucide-react';
import { ENCYCLOPEDIA_DE, ENCYCLOPEDIA_EN } from '../data/generated/encyclopedia';
import { PortionAndMixSheet } from '../components/PortionAndMixSheet';
import { SparklineChart, TopBar } from '../components/UiPrimitives';
import { formatNutrientAmount, localizedFoodName, localizedNutrientName, NUTRIENT_BY_ID, t } from '../domain/i18n';
import { amountOf } from '../domain/nutritionCalculator';
import type { FoodItem, NutrientType } from '../domain/types';
import { useApp } from '../state/AppContext';

export const NutrientDetailView: React.FC<{
  type: NutrientType;
  onBack: () => void;
}> = ({ type, onBack }) => {
  const { profile, foods, daySummary, chronicShortfalls14d, progress, markNutrientMastered, logMeals, selectedEpochDay, showToast } =
    useApp();
  const lang = profile.language;

  const articles = lang === 'GERMAN' ? ENCYCLOPEDIA_DE : ENCYCLOPEDIA_EN;
  const article = articles.find((a) => a.type === type)!;
  const intake = daySummary.micronutrientStatuses.find((m) => m.type === type)!;
  const trend14d = chronicShortfalls14d.nutrientReports.find((r) => r.type === type);
  const mastered = Boolean(progress[type]?.isMastered);

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [foodToLog, setFoodToLog] = useState<FoodItem | null>(null);

  const topFoods = useMemo(
    () =>
      [...foods]
        .filter((f) => amountOf(f.nutrientsPer100, type) > 0)
        .sort((a, b) => amountOf(b.nutrientsPer100, type) - amountOf(a.nutrientsPer100, type))
        .slice(0, 8),
    [foods, type]
  );

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title={localizedNutrientName(type, lang)} lang={lang} onBack={onBack} />

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Live intake card */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">{t(lang, 'Today Intake', 'Heutige Zufuhr')}</span>
            <span className="font-extrabold text-base text-nutri-600 dark:text-nutri-400">
              {Math.round(intake.percentOfRda)}% {t(lang, 'RDA', 'Bedarf')}
            </span>
          </div>
          <div className="text-sm font-bold">
            {formatNutrientAmount(intake.consumed, type)} / {formatNutrientAmount(intake.rda, type)}
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-nutri-500" style={{ width: `${Math.min(100, intake.percentOfRda)}%` }} />
          </div>
          {NUTRIENT_BY_ID[type].upperLimit !== null && (
            <div className="text-[11px] text-slate-500">
              {t(lang, 'Upper Limit (UL)', 'Obergrenze (UL)')}: {formatNutrientAmount(NUTRIENT_BY_ID[type].upperLimit!, type)}
            </div>
          )}
        </section>

        {/* 14-day history sparkline */}
        {trend14d && (
          <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>{t(lang, '14-Day History', '14-Tage-Verlauf')}</span>
              <span className="text-nutri-600 dark:text-nutri-400">
                {t(lang, 'Avg', 'Ø')} {Math.round(trend14d.adjustedAveragePercent)}%
              </span>
            </div>
            <SparklineChart points={trend14d.dailyPoints} height={54} />
          </section>
        )}

        {/* Science */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3 text-xs leading-relaxed">
          <div className="text-sm font-bold text-nutri-700 dark:text-nutri-300">{article.tagline}</div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-0.5">{t(lang, 'What It Does', 'Wirkung im Körper')}</h3>
            <p className="text-slate-600 dark:text-slate-300">{article.whatItDoes}</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-0.5">{t(lang, 'Why It Matters', 'Warum es wichtig ist')}</h3>
            <p className="text-slate-600 dark:text-slate-300">{article.whyItMatters}</p>
          </div>
          <div className="p-3 rounded-2xl bg-nutri-50 dark:bg-nutri-900/40 flex gap-2">
            <Lightbulb className="w-4 h-4 text-nutri-600 shrink-0 mt-0.5" />
            <span className="text-nutri-900 dark:text-nutri-100 font-medium">{article.absorptionTip}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <h4 className="font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                {t(lang, 'Absorption Boosters', 'Aufnahme-Verstärker')}
              </h4>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                {article.absorptionEnhancers.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-rose-700 dark:text-rose-400 mb-1">
                {t(lang, 'Inhibitors', 'Hemmstoffe')}
              </h4>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                {article.absorptionInhibitors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-amber-700 dark:text-amber-400 mb-1">
              {t(lang, 'Deficiency Signs', 'Mangelanzeichen')}
            </h4>
            <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
              {article.deficiencySigns.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <p className="text-[11px] text-slate-500">{article.excessNote}</p>
        </section>

        {/* Top food sources */}
        <section className="space-y-2">
          <h3 className="font-bold text-sm px-1">
            {t(lang, 'Top Food Sources (per 100g/ml)', 'Top-Lebensmittelquellen (pro 100 g/ml)')}
          </h3>
          {topFoods.map((f) => (
            <div
              key={f.id}
              className="p-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-semibold text-xs truncate">{localizedFoodName(f.name, lang)}</div>
                <div className="text-[11px] font-bold text-nutri-600 dark:text-nutri-400">
                  {formatNutrientAmount(amountOf(f.nutrientsPer100, type), type)} / 100 {f.per100Unit}
                </div>
              </div>
              <button
                onClick={() => setFoodToLog(f)}
                className="px-3 py-1.5 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 text-xs font-bold flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {t(lang, 'Log', 'Log')}
              </button>
            </div>
          ))}
        </section>

        {/* Interactive Mastery Quiz */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">{t(lang, 'Quick Mastery Quiz', 'Kurzes Wissens-Quiz')}</h3>
            {mastered && (
              <span className="flex items-center gap-1 text-xs font-bold text-nutri-600">
                <CheckCircle2 className="w-4 h-4" />
                {t(lang, 'Mastered', 'Gemeistert')}
              </span>
            )}
          </div>
          <p className="text-xs font-semibold">{article.quizQuestion}</p>
          <div className="space-y-1.5">
            {article.quizOptions.map((opt, idx) => {
              const picked = selectedAnswer === idx;
              const isCorrect = idx === article.correctOptionIndex;
              let cls = 'border-slate-200 dark:border-slate-700';
              if (selectedAnswer !== null) {
                if (isCorrect) cls = 'border-nutri-500 bg-nutri-50 dark:bg-nutri-900/40 font-bold';
                else if (picked) cls = 'border-rose-400 bg-rose-50 dark:bg-rose-950/40';
              }
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedAnswer(idx);
                    if (isCorrect) markNutrientMastered(type);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {selectedAnswer !== null && (
            <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">{article.quizExplanation}</p>
          )}
        </section>
      </main>

      <PortionAndMixSheet
        food={foodToLog}
        epochDay={selectedEpochDay}
        lang={lang}
        onClose={() => setFoodToLog(null)}
        onLog={async (entry) => {
          await logMeals([entry]);
          showToast(t(lang, 'Logged food', 'Lebensmittel erfasst'));
        }}
      />
    </div>
  );
};
