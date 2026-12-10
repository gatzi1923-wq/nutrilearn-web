import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildBackupJson,
  DEFAULT_USER_PROFILE,
  deleteMealLog,
  insertFood,
  insertMealLogs,
  loadInitialState,
  parseBackupJson,
  saveNutrientProgress,
  saveProfile,
  saveTargets,
  updateMealLog,
} from '../data/db';
import { analyzeLongTerm } from '../domain/longTermAnalyzer';
import { suggestCompleteMeals } from '../domain/mealSuggestionEngine';
import { aggregateDay, defaultDailyTargets, todayEpochDay } from '../domain/nutritionCalculator';
import type {
  DailyNutritionSummary,
  DailyTargets,
  FoodItem,
  LongTermNutritionReport,
  MealLogEntry,
  MealSuggestionResult,
  NutrientProgress,
  NutrientType,
  TrendWindow,
  UserProfile,
} from '../domain/types';

interface AppContextValue {
  ready: boolean;
  foods: FoodItem[];
  mealLogs: MealLogEntry[];
  progress: Record<NutrientType, NutrientProgress>;
  profile: UserProfile;
  targets: DailyTargets;
  selectedEpochDay: number;
  setSelectedEpochDay: (day: number) => void;
  daySummary: DailyNutritionSummary;
  chronicShortfalls14d: LongTermNutritionReport;
  getLongTermReport: (window: TrendWindow) => LongTermNutritionReport;
  mealSuggestions: MealSuggestionResult;
  toast: string | null;
  showToast: (msg: string) => void;
  updateProfile: (next: UserProfile) => Promise<void>;
  updateTargets: (next: DailyTargets) => Promise<void>;
  addFood: (food: Omit<FoodItem, 'id'> & { id?: number }) => Promise<FoodItem>;
  logMeals: (entries: Array<Omit<MealLogEntry, 'id'>>) => Promise<void>;
  editMeal: (entry: MealLogEntry) => Promise<void>;
  removeMeal: (id: number) => Promise<void>;
  markNutrientMastered: (type: NutrientType) => Promise<void>;
  exportBackup: () => string;
  importBackup: (rawJson: string) => Promise<{ mealsImported: number; foodsImported: number }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLogEntry[]>([]);
  const [progress, setProgress] = useState<Record<NutrientType, NutrientProgress>>(
    {} as Record<NutrientType, NutrientProgress>
  );
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [targets, setTargets] = useState<DailyTargets>(defaultDailyTargets('MALE'));
  const [selectedEpochDay, setSelectedEpochDay] = useState<number>(todayEpochDay);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const reloadAll = useCallback(async () => {
    const state = await loadInitialState();
    setFoods(state.foods);
    setMealLogs(state.mealLogs);
    setProgress(state.progress);
    setProfile(state.profile);
    setTargets(state.targets);
    setReady(true);
  }, []);

  useEffect(() => {
    reloadAll();
  }, [reloadAll]);

  // Apply light/dark theme cleanly
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = profile.themeMode === 'DARK' || (profile.themeMode === 'SYSTEM' && mq.matches);
      root.classList.toggle('dark', dark);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [profile.themeMode]);

  const dayEntries = useMemo(
    () => mealLogs.filter((e) => e.epochDay === selectedEpochDay),
    [mealLogs, selectedEpochDay]
  );

  const daySummary = useMemo(
    () => aggregateDay(selectedEpochDay, dayEntries, targets),
    [selectedEpochDay, dayEntries, targets]
  );

  const getLongTermReport = useCallback(
    (windowDays: TrendWindow) => analyzeLongTerm(mealLogs, targets, todayEpochDay(), windowDays),
    [mealLogs, targets]
  );

  const chronicShortfalls14d = useMemo(
    () => analyzeLongTerm(mealLogs, targets, todayEpochDay(), 14),
    [mealLogs, targets]
  );

  const mealSuggestions = useMemo(() => {
    const chronic = chronicShortfalls14d.nutrientReports
      .filter((r) => r.riskLevel === 'HIGH_RISK' || r.riskLevel === 'CHRONIC_DEFICIT')
      .map((r) => r.type);
    return suggestCompleteMeals(daySummary, foods, 4, chronic, profile.language);
  }, [daySummary, foods, chronicShortfalls14d, profile.language]);

  const updateProfile = useCallback(async (next: UserProfile) => {
    setProfile(next);
    await saveProfile(next);
  }, []);

  const updateTargets = useCallback(async (next: DailyTargets) => {
    setTargets(next);
    await saveTargets(next);
  }, []);

  const addFood = useCallback(async (food: Omit<FoodItem, 'id'> & { id?: number }) => {
    const saved = await insertFood(food);
    setFoods((prev) => {
      const filtered = prev.filter((f) => f.id !== saved.id);
      const next = [...filtered, saved];
      const rank = (s: FoodItem['source']) => (s === 'CUSTOM' ? 0 : s === 'OPEN_FOOD_FACTS' ? 1 : 2);
      next.sort((a, b) => rank(a.source) - rank(b.source) || a.name.localeCompare(b.name));
      return next;
    });
    return saved;
  }, []);

  const logMeals = useCallback(async (entries: Array<Omit<MealLogEntry, 'id'>>) => {
    const saved = await insertMealLogs(entries);
    setMealLogs((prev) => [...saved, ...prev].sort((a, b) => b.loggedAtMillis - a.loggedAtMillis));
  }, []);

  const editMeal = useCallback(async (entry: MealLogEntry) => {
    await updateMealLog(entry);
    setMealLogs((prev) => prev.map((e) => (e.id === entry.id ? entry : e)));
  }, []);

  const removeMeal = useCallback(async (id: number) => {
    await deleteMealLog(id);
    setMealLogs((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const markNutrientMastered = useCallback(async (type: NutrientType) => {
    const row: NutrientProgress = { type, isMastered: true, lastReviewedAtMillis: Date.now() };
    await saveNutrientProgress(row);
    setProgress((prev) => ({ ...prev, [type]: row }));
  }, []);

  const exportBackup = useCallback(
    () => buildBackupJson({ profile, targets, mealLogs, foods, progress }),
    [profile, targets, mealLogs, foods, progress]
  );

  const importBackup = useCallback(
    async (rawJson: string) => {
      const payload = parseBackupJson(rawJson);
      const restoredProfile: UserProfile = {
        ...DEFAULT_USER_PROFILE,
        ...payload.profile,
        geminiApiKey: profile.geminiApiKey, // Preserve existing API key on device
      };
      await saveProfile(restoredProfile);
      await saveTargets(payload.dailyTargets);

      // Deduplicate meal logs by (epochDay, loggedAtMillis, foodName, gramsOrMl)
      const existingKeys = new Set(
        mealLogs.map((m) => `${m.epochDay}|${m.loggedAtMillis}|${m.foodName}|${Math.round(m.gramsOrMl)}`)
      );
      const newMeals = (payload.mealLogs ?? []).filter(
        (m) => !existingKeys.has(`${m.epochDay}|${m.loggedAtMillis}|${m.foodName}|${Math.round(m.gramsOrMl)}`)
      );
      if (newMeals.length > 0) await insertMealLogs(newMeals);

      const existingFoodKeys = new Set(
        foods.map((f) => `${f.name.trim().toLowerCase()}|${f.source}`)
      );
      let foodsImported = 0;
      for (const cf of payload.customFoods ?? []) {
        const key = `${cf.name.trim().toLowerCase()}|${cf.source || 'CUSTOM'}`;
        if (!existingFoodKeys.has(key)) {
          await insertFood(cf);
          existingFoodKeys.add(key);
          foodsImported++;
        }
      }
      for (const sp of payload.scannedProducts ?? []) {
        await insertFood({
          name: sp.name,
          brand: sp.brand,
          category: 'Scanned Products',
          per100Unit: sp.per100Unit || 'g',
          defaultServingLabel: sp.defaultServingLabel || '100 g',
          defaultServingGrams: sp.defaultServingGrams || 100,
          barcode: sp.barcode,
          source: 'OPEN_FOOD_FACTS',
          nutrientsPer100: sp.nutrientsPer100,
        });
        foodsImported++;
      }
      for (const lp of payload.learningProgress ?? []) {
        if (lp.type) {
          await saveNutrientProgress(lp);
        }
      }

      await reloadAll();
      return { mealsImported: newMeals.length, foodsImported };
    },
    [foods, mealLogs, profile.geminiApiKey, reloadAll]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      foods,
      mealLogs,
      progress,
      profile,
      targets,
      selectedEpochDay,
      setSelectedEpochDay,
      daySummary,
      chronicShortfalls14d,
      getLongTermReport,
      mealSuggestions,
      toast,
      showToast,
      updateProfile,
      updateTargets,
      addFood,
      logMeals,
      editMeal,
      removeMeal,
      markNutrientMastered,
      exportBackup,
      importBackup,
    }),
    [
      ready,
      foods,
      mealLogs,
      progress,
      profile,
      targets,
      selectedEpochDay,
      daySummary,
      chronicShortfalls14d,
      getLongTermReport,
      mealSuggestions,
      toast,
      showToast,
      updateProfile,
      updateTargets,
      addFood,
      logMeals,
      editMeal,
      removeMeal,
      markNutrientMastered,
      exportBackup,
      importBackup,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
