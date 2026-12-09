import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert, TrendingUp } from 'lucide-react';
import { ENCYCLOPEDIA_DE, ENCYCLOPEDIA_EN } from '../data/generated/encyclopedia';
import { SparklineChart, TopBar } from '../components/UiPrimitives';
import { localizedNutrientName, localizedRiskLevel, localizedStorageNote, t } from '../domain/i18n';
import type { DeficiencyRiskLevel, NutrientType, TrendWindow } from '../domain/types';
import { useApp } from '../state/AppContext';

const WINDOWS: TrendWindow[] = [7, 14, 30];

export const TrendsScreen: React.FC<{
  onOpenProfile: () => void;
  onOpenNutrient: (type: NutrientType) => void;
}> = ({ onOpenProfile, onOpenNutrient }) => {
  const { profile, getLongTermReport } = useApp();
  const lang = profile.language;

  const [windowDays, setWindowDays] = useState<TrendWindow>(14);
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'AT_RISK' | 'HEALTHY'>('ALL');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const report = useMemo(() => getLongTermReport(windowDays), [getLongTermReport, windowDays]);
  const articles = lang === 'GERMAN' ? ENCYCLOPEDIA_DE : ENCYCLOPEDIA_EN;

  const filtered = report.nutrientReports.filter((r) => {
    if (riskFilter === 'AT_RISK') return r.riskLevel === 'HIGH_RISK' || r.riskLevel === 'CHRONIC_DEFICIT' || r.riskLevel === 'WATCH';
    if (riskFilter === 'HEALTHY') return r.riskLevel === 'HEALTHY';
    return true;
  });

  const badgeStyle = (risk: DeficiencyRiskLevel) => {
    if (risk === 'HIGH_RISK') return 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300';
    if (risk === 'CHRONIC_DEFICIT') return 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300';
    if (risk === 'WATCH') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300';
    if (risk === 'HEALTHY') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300';
    return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
  };

  return (
    <div className="pb-24">
      <TopBar
        lang={lang}
        onOpenProfile={onOpenProfile}
        title={
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-5 h-5 text-nutri-500" />
            {t(lang, 'Long-Term Trends', 'Langzeit-Trends')}
          </span>
        }
      />

      <main className="max-w-lg mx-auto px-4 pt-3 space-y-3.5">
        <div className="flex gap-2">
          {WINDOWS.map((w) => (
            <button
              key={w}
              onClick={() => setWindowDays(w)}
              className={`flex-1 py-2 rounded-2xl text-xs font-bold transition ${
                windowDays === w
                  ? 'bg-nutri-500 text-white shadow-sm'
                  : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t(lang, `${w} Days`, `${w} Tage`)}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldAlert className="w-4 h-4 text-nutri-600" />
            {report.hasEnoughData
              ? t(
                  lang,
                  `Analyzed ${report.trackedDaysCount} full tracking days`,
                  `${report.trackedDaysCount} vollständige Tage ausgewertet`
                )
              : t(
                  lang,
                  `Log at least 5 full days to unlock deficiency alerts (${report.trackedDaysCount}/5)`,
                  `Erfasse mindestens 5 volle Tage für Mangel-Warnungen (${report.trackedDaysCount}/5)`
                )}
          </div>
          <p className="text-xs text-slate-500">
            {t(
              lang,
              'Skipped or incomplete days (< 40% calorie goal) are excluded automatically. Water-soluble vitamins require daily replenishment while stored nutrients average across weeks.',
              'Ausgelassene Tage (< 40 % Kalorienziel) werden automatisch ignoriert. Wasserlösliche Vitamine brauchen tägliche Zufuhr, während gespeicherte Nährstoffe über Wochen gemittelt werden.'
            )}
          </p>
        </div>

        <div className="flex gap-1.5">
          {[
            { id: 'ALL' as const, label: t(lang, 'All (24)', 'Alle (24)') },
            { id: 'AT_RISK' as const, label: t(lang, 'Shortfalls', 'Engpässe') },
            { id: 'HEALTHY' as const, label: t(lang, 'Healthy', 'Gesund') },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setRiskFilter(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                riskFilter === f.id ? 'bg-nutri-500 text-white' : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isOpen = Boolean(expanded[item.type]);
            const art = articles.find((a) => a.type === item.type);
            return (
              <div
                key={item.type}
                className="p-3.5 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-2"
              >
                <button
                  onClick={() => setExpanded((prev) => ({ ...prev, [item.type]: !prev[item.type] }))}
                  className="w-full text-left space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{localizedNutrientName(item.type, lang)}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeStyle(item.riskLevel)}`}>
                      {localizedRiskLevel(item.riskLevel, lang)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {t(lang, 'Adj. avg', 'Ø Bedarf')}: <strong>{Math.round(item.adjustedAveragePercent)}%</strong> •{' '}
                      {item.daysBelowLow}/{item.trackedDays} {t(lang, 'days low', 'Tage niedrig')}
                    </span>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                  <SparklineChart points={item.dailyPoints} height={44} />
                </button>

                {isOpen && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="text-slate-500">{localizedStorageNote(item.storageProfile, lang)}</div>
                    {art && art.deficiencySigns.length > 0 && (
                      <div>
                        <div className="font-bold text-amber-700 dark:text-amber-400 mb-1">
                          {t(lang, 'Possible deficiency signs:', 'Mögliche Mangelanzeichen:')}
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                          {art.deficiencySigns.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <button
                      onClick={() => onOpenNutrient(item.type)}
                      className="px-3 py-1.5 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 font-bold"
                    >
                      {t(lang, 'Open Nutrient Deep-Dive & Top Foods', 'Nährstoff-Wissen & Top-Lebensmittel öffnen')}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
