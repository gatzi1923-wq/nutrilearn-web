import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Cookie,
  Dumbbell,
  EyeOff,
  Flame,
  Footprints,
  Leaf,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
  Sunrise,
  Trash2,
  Utensils,
} from 'lucide-react';
import { EditLoggedMealSheet } from '../components/EditLoggedMealSheet';
import { MealSuggestionsSheet } from '../components/MealSuggestionsSheet';
import { CalorieRing, IosInstallBanner, MacroBar, TopBar } from '../components/UiPrimitives';
import {
  buildAppleHealthPullShortcutUrl,
  hasActivityData,
  HEALTH_APP_SOURCES,
} from '../domain/healthBalance';
import {
  formatNumber,
  formatNutrientAmount,
  localizedCategoryLabel,
  localizedFoodName,
  localizedMealSlot,
  localizedNutrientName,
  localizedStatus,
  NUTRIENT_BY_ID,
  t,
} from '../domain/i18n';
import { formatEpochDayShort, formatTimeHHmm, MEAL_SLOT_DISPLAY_ORDER, todayEpochDay } from '../domain/nutritionCalculator';
import type { MealLogEntry, MealSlot, NutrientCategory, NutrientStatus, NutrientType } from '../domain/types';
import { useApp } from '../state/AppContext';

const CATEGORIES: NutrientCategory[] = ['VITAMINS', 'MINERALS_ELECTROLYTES', 'TRACE_ELEMENTS'];
const STATUSES: NutrientStatus[] = ['LOW', 'OPTIMAL', 'HIGH'];

export const TodayScreen: React.FC<{
  onQuickLog: () => void;
  onOpenProfile: () => void;
  onOpenTrends: () => void;
  onOpenNutrient: (type: NutrientType) => void;
}> = ({ onQuickLog, onOpenProfile, onOpenTrends, onOpenNutrient }) => {
  const {
    profile,
    selectedEpochDay,
    setSelectedEpochDay,
    daySummary,
    selectedDayActivity,
    selectedDayBalance,
    saveActivityForDay,
    updateProfile,
    chronicShortfalls14d,
    mealSuggestions,
    editMeal,
    removeMeal,
    logMeals,
    showToast,
  } = useApp();
  const lang = profile.language;

  const [statusFilter, setStatusFilter] = useState<NutrientStatus | null>(null);
  const [editingEntry, setEditingEntry] = useState<MealLogEntry | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [editingActivity, setEditingActivity] = useState(false);
  const [totalBurnInput, setTotalBurnInput] = useState('');
  const [activeBurnInput, setActiveBurnInput] = useState('');
  const [stepsInput, setStepsInput] = useState('');
  const [workoutInput, setWorkoutInput] = useState('');
  const [sourceInput, setSourceInput] = useState<string>('Apple Health');

  const openActivityEditor = () => {
    setTotalBurnInput(selectedDayActivity?.totalCaloriesBurnedKcal ? String(Math.round(selectedDayActivity.totalCaloriesBurnedKcal)) : '');
    setActiveBurnInput(selectedDayActivity?.activeCaloriesBurnedKcal ? String(Math.round(selectedDayActivity.activeCaloriesBurnedKcal)) : '');
    setStepsInput(selectedDayActivity?.steps ? String(Math.round(selectedDayActivity.steps)) : '');
    setWorkoutInput(selectedDayActivity?.exerciseMinutes ? String(Math.round(selectedDayActivity.exerciseMinutes)) : '');
    setSourceInput(selectedDayActivity?.source || 'Apple Health');
    setEditingActivity(true);
  };

  const days = useMemo(() => {
    const today = todayEpochDay();
    return Array.from({ length: 14 }, (_, i) => today - 13 + i);
  }, []);

  const chronicAlerts = useMemo(
    () =>
      chronicShortfalls14d.nutrientReports.filter(
        (r) => r.riskLevel === 'HIGH_RISK' || r.riskLevel === 'CHRONIC_DEFICIT'
      ),
    [chronicShortfalls14d]
  );

  return (
    <div className="pb-24">
      <TopBar
        lang={lang}
        onOpenProfile={onOpenProfile}
        title={
          <span className="flex items-center gap-1.5">
            <Leaf className="w-5 h-5 text-nutri-500" />
            NutriLearn
          </span>
        }
        right={
          <button
            onClick={onQuickLog}
            className="px-3.5 py-1.5 rounded-full bg-nutri-100 dark:bg-nutri-900/70 text-nutri-700 dark:text-nutri-300 font-bold text-xs flex items-center gap-1 active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            {t(lang, 'Log', 'Erfassen')}
          </button>
        }
      />

      <IosInstallBanner lang={lang} />

      <main className="max-w-lg mx-auto px-4 pt-3 space-y-4">
        {/* Date strip */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {days.map((d) => {
            const info = formatEpochDayShort(d, lang);
            const selected = d === selectedEpochDay;
            return (
              <button
                key={d}
                onClick={() => setSelectedEpochDay(d)}
                className={`shrink-0 w-12 py-2 rounded-2xl flex flex-col items-center justify-center transition ${
                  selected
                    ? 'bg-nutri-500 text-white shadow-sm'
                    : 'bg-white dark:bg-[#16201b] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-800'
                }`}
              >
                <span className="text-[10px] font-semibold opacity-80">{info.weekday}</span>
                <span className="text-sm font-bold">{info.dayNum}</span>
              </button>
            );
          })}
        </div>

        {/* Macro overview card */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] shadow-sm border border-slate-200/70 dark:border-slate-800 flex items-center gap-4">
          <CalorieRing consumed={daySummary.totals.kcal} target={daySummary.targets.kcal} lang={lang} />
          <div className="flex-1 space-y-2.5 min-w-0">
            <MacroBar
              label={t(lang, 'Protein', 'Eiweiß')}
              consumed={daySummary.totals.proteinG}
              target={daySummary.targets.proteinG}
              barClass="bg-emerald-500"
            />
            <MacroBar
              label={t(lang, 'Carbohydrates', 'Kohlenhydrate')}
              consumed={daySummary.totals.carbsG}
              target={daySummary.targets.carbsG}
              barClass="bg-amber-500"
            />
            <MacroBar
              label={t(lang, 'Fats', 'Fette')}
              consumed={daySummary.totals.fatG}
              target={daySummary.targets.fatG}
              barClass="bg-sky-500"
            />
          </div>
        </section>

        {/* Energy Balance & Health Apps Card (Apple Health, Mi Fitness, Google Fit, Garmin, etc.) */}
        {profile.showHealthCardOnToday !== false && (
          <section className="p-3.5 rounded-3xl bg-slate-100/80 dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Flame className="w-4 h-4 text-nutri-600 shrink-0" />
                <span className="font-bold text-xs truncate">
                  {t(lang, 'Energy Balance', 'Energiebilanz')} • {selectedDayActivity?.source || t(lang, 'Health Apps', 'Health-Apps')}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={buildAppleHealthPullShortcutUrl()}
                  title={t(lang, 'Sync via Apple Health Shortcut', 'Über Apple-Health-Kurzbefehl synchronisieren')}
                  className="p-1.5 rounded-full text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => (editingActivity ? setEditingActivity(false) : openActivityEditor())}
                  title={t(lang, 'Log or edit burned calories & steps', 'Verbrannte Kalorien & Schritte eintragen')}
                  className="p-1.5 rounded-full text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateProfile({ ...profile, showHealthCardOnToday: false });
                    showToast(
                      t(
                        lang,
                        'Health card hidden — re-enable anytime in Profile',
                        'Health-Karte ausgeblendet – jederzeit im Profil wieder einblendbar'
                      )
                    );
                  }}
                  title={t(lang, 'Hide health card', 'Health-Karte ausblenden')}
                  className="p-1.5 rounded-full text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {editingActivity ? (
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={totalBurnInput}
                    onChange={(e) => setTotalBurnInput(e.target.value)}
                    placeholder={t(lang, 'Total burned kcal', 'Gesamt verbrannt kcal')}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={activeBurnInput}
                    onChange={(e) => setActiveBurnInput(e.target.value)}
                    placeholder={t(lang, 'Active burn kcal', 'Aktiv verbrannt kcal')}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={stepsInput}
                    onChange={(e) => setStepsInput(e.target.value)}
                    placeholder={t(lang, 'Steps', 'Schritte')}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={workoutInput}
                    onChange={(e) => setWorkoutInput(e.target.value)}
                    placeholder={t(lang, 'Workout min', 'Training Min.')}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <select
                  value={sourceInput}
                  onChange={(e) => setSourceInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  {HEALTH_APP_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingActivity(false)}
                    className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    {t(lang, 'Cancel', 'Abbrechen')}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const parseOpt = (v: string) => {
                        const n = Number(v.trim().replace(',', '.'));
                        return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
                      };
                      await saveActivityForDay({
                        epochDay: selectedEpochDay,
                        totalCaloriesBurnedKcal: parseOpt(totalBurnInput),
                        activeCaloriesBurnedKcal: parseOpt(activeBurnInput),
                        steps: parseOpt(stepsInput),
                        exerciseMinutes: parseOpt(workoutInput),
                        source: sourceInput,
                      });
                      setEditingActivity(false);
                      showToast(t(lang, 'Saved daily activity', 'Tagesaktivität gespeichert'));
                    }}
                    className="flex-1 py-2 rounded-xl bg-nutri-500 text-white text-xs font-bold"
                  >
                    {t(lang, 'Save Activity', 'Speichern')}
                  </button>
                </div>
              </div>
            ) : !hasActivityData(selectedDayActivity) ? (
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {t(
                    lang,
                    'Sync from Apple Health, Mi Fitness, Google Fit or Garmin — or tap Edit to enter burned calories.',
                    'Aus Apple Health, Mi Fitness, Google Fit oder Garmin synchronisieren – oder über Bearbeiten eintragen.'
                  )}
                </span>
                <button
                  type="button"
                  onClick={openActivityEditor}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-nutri-700 dark:text-nutri-300"
                >
                  {t(lang, 'Enter', 'Eintragen')}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500">{t(lang, 'Eaten', 'Gegessen')}</div>
                    <div className="text-sm font-extrabold">{Math.round(selectedDayBalance.eatenKcal)} kcal</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500">
                      {selectedDayBalance.isTotalBurn ? t(lang, 'Burned', 'Verbrannt') : t(lang, 'Active Burn', 'Aktiv verbrannt')}
                    </div>
                    <div className="text-sm font-extrabold">
                      {selectedDayBalance.burnedKcal != null ? `${Math.round(selectedDayBalance.burnedKcal)} kcal` : '—'}
                    </div>
                    {selectedDayBalance.isTotalBurn &&
                      selectedDayBalance.activeBurnKcal != null &&
                      selectedDayBalance.activeBurnKcal > 0 && (
                        <div className="text-[10px] text-slate-500">
                          {Math.round(selectedDayBalance.activeBurnKcal)} {t(lang, 'active', 'aktiv')}
                        </div>
                      )}
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-semibold text-slate-500">{t(lang, 'Net', 'Bilanz')}</div>
                    {selectedDayBalance.netBalanceKcal != null ? (
                      <>
                        <div
                          className={`text-sm font-extrabold ${
                            selectedDayBalance.tone === 'ON_TRACK'
                              ? 'text-nutri-600 dark:text-nutri-400'
                              : selectedDayBalance.tone === 'SLIGHT_DRIFT'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {Math.round(selectedDayBalance.netBalanceKcal) > 0 ? '+' : ''}
                          {Math.round(selectedDayBalance.netBalanceKcal)} kcal
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500">
                          {Math.round(selectedDayBalance.netBalanceKcal) <= 0
                            ? t(lang, 'Deficit', 'Defizit')
                            : t(lang, 'Surplus', 'Überschuss')}
                        </div>
                      </>
                    ) : (
                      <div className="text-sm font-bold text-slate-400">—</div>
                    )}
                  </div>
                </div>

                {((selectedDayActivity?.steps ?? 0) > 0 || (selectedDayActivity?.exerciseMinutes ?? 0) > 0) && (
                  <div className="flex items-center gap-4 pt-0.5 text-[11px] font-semibold text-slate-500">
                    {(selectedDayActivity?.steps ?? 0) > 0 && (
                      <span className="flex items-center gap-1">
                        <Footprints className="w-3.5 h-3.5 text-nutri-600" />
                        {selectedDayActivity!.steps} {t(lang, 'steps', 'Schritte')}
                      </span>
                    )}
                    {(selectedDayActivity?.exerciseMinutes ?? 0) > 0 && (
                      <span className="flex items-center gap-1">
                        <Dumbbell className="w-3.5 h-3.5 text-nutri-600" />
                        {selectedDayActivity!.exerciseMinutes} {t(lang, 'min workout', 'Min. Training')}
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Logged Meals */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-sm">
              {t(lang, `Logged Meals (${daySummary.entries.length})`, `Erfasste Mahlzeiten (${daySummary.entries.length})`)}
            </h2>
            <span className="text-xs text-slate-500">
              {t(lang, 'Fiber', 'Ballaststoffe')}: {Math.round(daySummary.totals.fiberG)}g /{' '}
              {Math.round(daySummary.targets.fiberG)}g
            </span>
          </div>

          {daySummary.entries.length === 0 ? (
            <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 flex items-center gap-3">
              <Utensils className="w-5 h-5 text-nutri-600 shrink-0" />
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  {t(lang, 'No meals logged yet', 'Noch keine Mahlzeiten erfasst')}
                </div>
                {t(
                  lang,
                  'Search foods, scan a barcode, or snap a meal photo to watch your 24 micronutrients fill up.',
                  'Suche Lebensmittel, scanne einen Barcode oder fotografiere dein Essen, um alle 24 Mikronährstoffe zu verfolgen.'
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {MEAL_SLOT_DISPLAY_ORDER.map((slot) => {
                const slotEntries = daySummary.entries
                  .filter((e) => e.mealSlot === slot)
                  .sort((a, b) => a.loggedAtMillis - b.loggedAtMillis);
                if (slotEntries.length === 0) return null;
                const slotIcon = (s: MealSlot) => {
                  if (s === 'BREAKFAST') return <Sunrise className="w-3.5 h-3.5 text-nutri-600 dark:text-nutri-400" />;
                  if (s === 'LUNCH') return <Sun className="w-3.5 h-3.5 text-nutri-600 dark:text-nutri-400" />;
                  if (s === 'SNACK') return <Cookie className="w-3.5 h-3.5 text-nutri-600 dark:text-nutri-400" />;
                  return <Moon className="w-3.5 h-3.5 text-nutri-600 dark:text-nutri-400" />;
                };
                return (
                  <div key={slot} className="space-y-1.5">
                    <div className="flex items-center gap-1.5 px-1 pt-0.5 text-xs font-bold text-nutri-600 dark:text-nutri-400">
                      {slotIcon(slot)}
                      <span>{localizedMealSlot(slot, lang)}</span>
                    </div>
                    {slotEntries.map((entry) => (
                      <div
                        key={entry.id}
                        onClick={() => setEditingEntry(entry)}
                        className="p-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 cursor-pointer active:scale-[0.99] transition"
                      >
                        {entry.photoUri && (
                          <img src={entry.photoUri} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm truncate">{localizedFoodName(entry.foodName, lang)}</div>
                          <div className="text-[11px] text-slate-400">
                            {formatTimeHHmm(entry.loggedAtMillis)} • {formatNumber(entry.gramsOrMl)} {entry.unit}
                          </div>
                          <div className="text-xs text-slate-500">
                            {Math.round(entry.nutrients.kcal)} kcal • {t(lang, 'P', 'E')} {Math.round(entry.nutrients.proteinG)}g{' '}
                            {t(lang, 'C', 'KH')} {Math.round(entry.nutrients.carbsG)}g F {Math.round(entry.nutrients.fatG)}g
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingEntry(entry);
                          }}
                          aria-label={t(lang, 'Edit', 'Bearbeiten')}
                          className="p-2 rounded-full text-nutri-600 hover:bg-nutri-50 dark:hover:bg-nutri-900/40"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeMeal(entry.id);
                          }}
                          aria-label={t(lang, 'Delete', 'Löschen')}
                          className="p-2 rounded-full text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Chronic 14-day shortfall alert */}
        {chronicAlerts.length > 0 && (
          <section className="p-4 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              {t(
                lang,
                `14-Day Chronic Shortfall Alert (${chronicAlerts.length})`,
                `14-Tage-Mangelhinweis (${chronicAlerts.length})`
              )}
            </div>
            <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
              {chronicAlerts
                .slice(0, 3)
                .map((c) => `${NUTRIENT_BY_ID[c.type].shortCode} ${Math.round(c.adjustedAveragePercent)}%`)
                .join(' • ')}
            </p>
            <button
              onClick={onOpenTrends}
              className="px-3.5 py-2 rounded-xl bg-amber-200/80 dark:bg-amber-900/60 text-amber-950 dark:text-amber-100 text-xs font-bold"
            >
              {t(lang, 'Inspect Long-Term Trends', 'Langzeit-Trends ansehen')}
            </button>
          </section>
        )}

        {/* Smart Meal Gap-Filler */}
        <section className="p-4 rounded-3xl bg-nutri-50 dark:bg-nutri-900/35 border border-nutri-200 dark:border-nutri-800 space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-sm text-nutri-800 dark:text-nutri-200">
            <Sparkles className="w-4 h-4 text-nutri-600" />
            {t(lang, 'Complete Meal Gap-Filler', 'Smarte Mahlzeiten-Vorschläge')}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t(
              lang,
              `${mealSuggestions.missingNutrients.length} missing micronutrients today`,
              `${mealSuggestions.missingNutrients.length} fehlende Mikronährstoffe heute`
            )}
          </p>
          <button
            onClick={() => setShowSuggestions(true)}
            className="px-4 py-2.5 rounded-xl bg-nutri-500 text-white text-xs font-bold shadow-sm"
          >
            {t(
              lang,
              `Suggest Complete Meals (${mealSuggestions.suggestions.length})`,
              `Mahlzeiten vorschlagen (${mealSuggestions.suggestions.length})`
            )}
          </button>
        </section>

        {/* 24 Micronutrients Breakdown */}
        <section className="space-y-3 pt-1">
          <div>
            <h2 className="font-bold text-base">{t(lang, 'Micronutrient Breakdown (24)', 'Mikronährstoffe im Detail (24)')}</h2>
            <p className="text-xs text-slate-500">
              {t(
                lang,
                'Tap any micronutrient to open its science & absorption deep-dive',
                'Tippe auf einen Nährstoff für Wissenschaft & Aufnahme-Tipps'
              )}
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setStatusFilter(null)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                statusFilter === null ? 'bg-nutri-500 text-white' : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t(lang, 'All (24)', 'Alle (24)')}
            </button>
            {STATUSES.map((st) => {
              const cnt = daySummary.micronutrientStatuses.filter((m) => m.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(statusFilter === st ? null : st)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                    statusFilter === st ? 'bg-nutri-500 text-white' : 'bg-white dark:bg-[#16201b] border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {localizedStatus(st, lang)} ({cnt})
                </button>
              );
            })}
          </div>

          {CATEGORIES.map((cat) => {
            const items = daySummary.micronutrientStatuses.filter(
              (m) => NUTRIENT_BY_ID[m.type].category === cat && (!statusFilter || m.status === statusFilter)
            );
            if (!items.length) return null;
            return (
              <div key={cat} className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-nutri-600 dark:text-nutri-400 px-1 pt-1">
                  {localizedCategoryLabel(cat, lang)}
                </h3>
                {items.map((intake) => {
                  const color =
                    intake.status === 'HIGH'
                      ? 'bg-rose-500'
                      : intake.status === 'OPTIMAL'
                        ? 'bg-nutri-500'
                        : 'bg-amber-500';
                  return (
                    <button
                      key={intake.type}
                      onClick={() => onOpenNutrient(intake.type)}
                      className="w-full text-left p-3 rounded-2xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-1.5 active:scale-[0.99] transition"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{localizedNutrientName(intake.type, lang)}</span>
                        <span className="flex items-center gap-1 font-bold">
                          {Math.round(intake.percentOfRda)}%
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{ width: `${Math.min(100, intake.percentOfRda)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>
                          {formatNutrientAmount(intake.consumed, intake.type)} / {formatNutrientAmount(intake.rda, intake.type)}
                        </span>
                        <span className="font-medium">{localizedStatus(intake.status, lang)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </section>
      </main>

      <EditLoggedMealSheet
        entry={editingEntry}
        dailyTargets={daySummary.targets}
        dayTotals={daySummary.totals}
        lang={lang}
        onClose={() => setEditingEntry(null)}
        onSave={async (updated) => {
          setEditingEntry(null);
          await editMeal(updated);
          showToast(t(lang, 'Meal updated', 'Eintrag aktualisiert'));
        }}
        onDelete={async (id) => {
          setEditingEntry(null);
          await removeMeal(id);
          showToast(t(lang, 'Meal deleted', 'Eintrag gelöscht'));
        }}
        onOpenNutrient={(type) => {
          setEditingEntry(null);
          onOpenNutrient(type);
        }}
      />

      <MealSuggestionsSheet
        open={showSuggestions}
        result={mealSuggestions}
        summary={daySummary}
        geminiApiKey={profile.geminiApiKey}
        aiSpeedMode={profile.aiSpeedMode}
        lang={lang}
        onClose={() => setShowSuggestions(false)}
        onOpenProfile={onOpenProfile}
        onLogMeal={async (sug, slot) => {
          const now = Date.now();
          await logMeals(
            sug.ingredients.map((ing, idx) => ({
              epochDay: selectedEpochDay,
              loggedAtMillis: now + idx,
              mealSlot: slot,
              foodName: ing.food.name,
              foodId: ing.food.id || null,
              gramsOrMl: ing.grams,
              unit: ing.food.per100Unit,
              mixSummary: `${sug.isAiGenerated ? 'Gemini AI' : 'Smart Meal'}: ${sug.title}`,
              nutrients: ing.nutrients,
            }))
          );
          showToast(t(lang, `Logged ${sug.title}`, `${sug.title} erfasst`));
        }}
      />
    </div>
  );
};
