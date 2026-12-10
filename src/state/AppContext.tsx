import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildBackupJson,
  DEFAULT_USER_PROFILE,
  deleteMealLog,
  insertFood,
  insertMealLogs,
  loadCloudSyncMetadata,
  loadDailyActivities,
  loadInitialState,
  parseBackupJson,
  saveCloudSyncMetadata,
  saveDailyActivity,
  saveNutrientProgress,
  saveProfile,
  saveTargets,
  updateMealLog,
} from '../data/db';
import { computeEnergyBalance, effectiveCalorieTarget, parseHealthQueryParams } from '../domain/healthBalance';
import { t } from '../domain/i18n';
import { analyzeLongTerm } from '../domain/longTermAnalyzer';
import { suggestCompleteMeals } from '../domain/mealSuggestionEngine';
import { aggregateDay, defaultDailyTargets, todayEpochDay } from '../domain/nutritionCalculator';
import type {
  DailyEnergyBalance,
  DailyHealthActivity,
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
import {
  fetchAllRemoteData,
  formatSupabaseError,
  isSessionExpiringSoon,
  isUnauthorizedError,
  mealClientKey,
  planFoodSync,
  planLearningProgressSync,
  planMealSync,
  planProfileSync,
  pushRemoteChanges,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
  supabaseFetchUserFromToken,
  supabaseRefreshSession,
  supabaseResendConfirmation,
  supabaseSignIn,
  supabaseSignOut,
  supabaseSignUp,
  type CloudAccountSession,
  type CloudSyncState,
  type CloudSyncSummary,
  type SignUpOutcome,
} from '../services/supabaseSync';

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
  selectedDayActivity: DailyHealthActivity | null;
  selectedDayBalance: DailyEnergyBalance;
  saveActivityForDay: (activity: DailyHealthActivity) => Promise<void>;
  chronicShortfalls14d: LongTermNutritionReport;
  getLongTermReport: (window: TrendWindow) => LongTermNutritionReport;
  mealSuggestions: MealSuggestionResult;
  toast: string | null;
  showToast: (msg: string) => void;
  cloudSync: CloudSyncState;
  signUpCloudAccount: (email: string, password: string) => Promise<SignUpOutcome>;
  signInCloudAccount: (email: string, password: string) => Promise<CloudSyncSummary>;
  resendCloudConfirmation: (email: string) => Promise<void>;
  signOutCloudAccount: () => Promise<void>;
  syncCloudNow: () => Promise<CloudSyncSummary>;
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
const CLOUD_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLogEntry[]>([]);
  const [progress, setProgress] = useState<Record<NutrientType, NutrientProgress>>(
    {} as Record<NutrientType, NutrientProgress>
  );
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [targets, setTargets] = useState<DailyTargets>(defaultDailyTargets('MALE'));
  const [dailyActivities, setDailyActivities] = useState<Record<number, DailyHealthActivity>>({});
  const [selectedEpochDay, setSelectedEpochDay] = useState<number>(todayEpochDay);
  const [toast, setToast] = useState<string | null>(null);
  const [cloudSync, setCloudSync] = useState<CloudSyncState>({
    isConfigured: CLOUD_CONFIGURED,
    isSignedIn: false,
    userEmail: null,
    isSyncing: false,
    lastSyncedAtMillis: null,
    lastError: null,
    pendingEmailConfirmation: null,
  });

  const syncInFlightRef = useRef<Promise<CloudSyncSummary> | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const profileRef = useRef<UserProfile>(profile);
  profileRef.current = profile;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const reloadAll = useCallback(async () => {
    const [state, activities] = await Promise.all([loadInitialState(), loadDailyActivities()]);
    setFoods(state.foods);
    setMealLogs(state.mealLogs);
    setProgress(state.progress);
    setProfile(state.profile);
    setTargets(state.targets);
    setDailyActivities(activities);
    setReady(true);
    return state;
  }, []);

  const performSyncInternal = useCallback(
    async (explicitSession?: CloudAccountSession): Promise<CloudSyncSummary> => {
      if (syncInFlightRef.current) return syncInFlightRef.current;

      const task = (async (): Promise<CloudSyncSummary> => {
        let meta = await loadCloudSyncMetadata();
        let session = explicitSession ?? meta.session;
        if (!session) throw new Error('Not signed in');

        setCloudSync((prev) => ({ ...prev, isSyncing: true, lastError: null }));

        const ensureFresh = async (s: CloudAccountSession): Promise<CloudAccountSession> => {
          if (!isSessionExpiringSoon(s)) return s;
          const refreshed = await supabaseRefreshSession(s);
          meta = { ...meta, session: refreshed };
          await saveCloudSyncMetadata(meta);
          return refreshed;
        };

        const runCycle = async (activeSession: CloudAccountSession): Promise<CloudSyncSummary> => {
          const localState = await loadInitialState();
          const remote = await fetchAllRemoteData(activeSession);
          const now = Date.now();
          let changedLocal = false;

          // 1. Profile & Daily Targets (Gemini API key NEVER uploaded)
          const profilePlan = planProfileSync({
            userId: activeSession.userId,
            localProfile: localState.profile,
            localTargets: localState.targets,
            localProfileUpdatedAtMillis: meta.profileUpdatedAtMillis,
            remoteProfile: remote.profiles[0] ?? null,
            nowMillis: now,
          });
          if (profilePlan.applyRemoteProfile) {
            await saveProfile(profilePlan.applyRemoteProfile);
            changedLocal = true;
          }
          if (profilePlan.applyRemoteTargets) {
            await saveTargets(profilePlan.applyRemoteTargets);
            changedLocal = true;
          }
          if (profilePlan.remoteUpdatedAtMillis != null) {
            meta = { ...meta, profileUpdatedAtMillis: profilePlan.remoteUpdatedAtMillis };
          } else if (profilePlan.pushToRemote && meta.profileUpdatedAtMillis === 0) {
            meta = { ...meta, profileUpdatedAtMillis: profilePlan.pushToRemote.updated_at_millis };
          }

          // 2. Logged Meals (per-meal merge + edit resolution + delete tombstones)
          const mealPlan = planMealSync({
            userId: activeSession.userId,
            localMeals: localState.mealLogs,
            remoteMeals: remote.meals,
            localEditTimestamps: meta.mealEditTimestamps,
            localDeleteTombstones: meta.mealDeleteTombstones,
          });
          if (mealPlan.toInsertLocally.length > 0) {
            await insertMealLogs(mealPlan.toInsertLocally);
            changedLocal = true;
          }
          for (const updatedMeal of mealPlan.toUpdateLocally) {
            await updateMealLog(updatedMeal);
            changedLocal = true;
          }
          for (const localId of mealPlan.toDeleteLocalIds) {
            await deleteMealLog(localId);
            changedLocal = true;
          }

          // 3. Custom & Scanned Foods
          const foodPlan = planFoodSync({
            userId: activeSession.userId,
            localFoods: localState.foods,
            remoteFoods: remote.foods,
            nowMillis: now,
          });
          for (const f of foodPlan.toInsertLocally) {
            await insertFood(f);
            changedLocal = true;
          }

          // 4. Encyclopedia Learning Progress (union merge)
          const progressPlan = planLearningProgressSync({
            userId: activeSession.userId,
            localProgress: localState.progress,
            remoteProgress: remote.progress,
          });
          for (const p of progressPlan.toUpsertLocally) {
            await saveNutrientProgress(p);
            changedLocal = true;
          }

          // Push all local additions/updates/tombstones in one batch
          await pushRemoteChanges(activeSession, {
            profile: profilePlan.pushToRemote,
            meals: mealPlan.toPushRemotely,
            foods: foodPlan.toPushRemotely,
            progress: progressPlan.toPushRemotely,
          });

          const syncedAt = Date.now();
          meta = { ...meta, session: activeSession, lastSyncedAtMillis: syncedAt };
          await saveCloudSyncMetadata(meta);

          if (changedLocal) {
            await reloadAll();
          }

          setCloudSync((prev) => ({
            ...prev,
            isSignedIn: true,
            userEmail: activeSession.email,
            isSyncing: false,
            lastSyncedAtMillis: syncedAt,
            lastError: null,
            pendingEmailConfirmation: null,
          }));

          return {
            mealsPushed: mealPlan.toPushRemotely.length,
            mealsPulled: mealPlan.toInsertLocally.length + mealPlan.toUpdateLocally.length,
            mealsDeleted: mealPlan.toDeleteLocalIds.length,
            foodsSynced: foodPlan.toInsertLocally.length + foodPlan.toPushRemotely.length,
            progressSynced: progressPlan.toUpsertLocally.length + progressPlan.toPushRemotely.length,
          };
        };

        try {
          session = await ensureFresh(session);
          return await runCycle(session);
        } catch (err) {
          if (isUnauthorizedError(err)) {
            const refreshed = await supabaseRefreshSession(session);
            meta = { ...meta, session: refreshed };
            await saveCloudSyncMetadata(meta);
            return await runCycle(refreshed);
          }
          const formatted = formatSupabaseError(err, profileRef.current.language);
          setCloudSync((prev) => ({ ...prev, isSyncing: false, lastError: formatted }));
          throw new Error(formatted);
        }
      })();

      syncInFlightRef.current = task;
      try {
        return await task;
      } finally {
        syncInFlightRef.current = null;
      }
    },
    [reloadAll]
  );

  const scheduleBackgroundSync = useCallback(() => {
    if (!CLOUD_CONFIGURED) return;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      loadCloudSyncMetadata().then((meta) => {
        if (meta.session) {
          performSyncInternal(meta.session).catch(() => {
            // Silent background sync failure (e.g. offline)
          });
        }
      });
    }, 1500);
  }, [performSyncInternal]);

  // Initial load + handle Supabase confirmation email redirect hash + startup sync
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const initialState = await reloadAll();
      if (cancelled) return;

      // Universal Health App URL bridge (Apple Shortcuts / Mi Fitness / Google Fit / Tasker / IFTTT)
      if (window.location.search) {
        const importedActivity = parseHealthQueryParams(window.location.search, todayEpochDay());
        if (importedActivity) {
          const updatedActivities = await saveDailyActivity(importedActivity);
          setDailyActivities(updatedActivities);
          setSelectedEpochDay(importedActivity.epochDay);
          // Clean query string while keeping path & hash intact
          window.history.replaceState(null, '', window.location.pathname + window.location.hash);
          showToast(
            t(
              initialState.profile.language,
              `Synced activity from ${importedActivity.source ?? 'Health App'}!`,
              `Aktivität aus ${importedActivity.source ?? 'Health-App'} synchronisiert!`
            )
          );
        }
      }

      let meta = await loadCloudSyncMetadata();

      // Handle email confirmation redirect (`#access_token=...&refresh_token=...&type=signup`)
      const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
      if (hash.includes('access_token=')) {
        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        const expiresIn = Number(params.get('expires_in') ?? '3600') || 3600;
        const type = params.get('type');
        // Clean hash from URL right away
        window.history.replaceState(null, '', window.location.pathname + window.location.search);

        if (accessToken && refreshToken) {
          const userInfo = await supabaseFetchUserFromToken(accessToken).catch(() => null);
          if (userInfo) {
            const confirmedSession: CloudAccountSession = {
              userId: userInfo.userId,
              email: userInfo.email,
              accessToken,
              refreshToken,
              expiresAtEpochSeconds: Math.floor(Date.now() / 1000) + expiresIn,
            };
            meta = { ...meta, session: confirmedSession };
            await saveCloudSyncMetadata(meta);
            setCloudSync((prev) => ({
              ...prev,
              isSignedIn: true,
              userEmail: confirmedSession.email,
              pendingEmailConfirmation: null,
              lastError: null,
            }));
            if (type === 'signup') {
              showToast(
                t(
                  initialState.profile.language,
                  'Email confirmed! Signed in & syncing your NutriLearn account.',
                  'E-Mail bestätigt! Angemeldet & NutriLearn-Konto wird synchronisiert.'
                )
              );
            }
          }
        }
      }

      if (meta.session) {
        setCloudSync((prev) => ({
          ...prev,
          isSignedIn: true,
          userEmail: meta.session!.email,
          lastSyncedAtMillis: meta.lastSyncedAtMillis,
        }));
        performSyncInternal(meta.session).catch(() => {
          // Silent startup sync failure when offline
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [performSyncInternal, reloadAll, showToast]);

  // Quiet background sync when returning to app or coming back online (if stale > 30s)
  useEffect(() => {
    const syncIfStale = () => {
      if (document.visibilityState === 'hidden') return;
      loadCloudSyncMetadata().then((meta) => {
        if (!meta.session) return;
        const last = meta.lastSyncedAtMillis ?? 0;
        if (Date.now() - last >= 30_000) {
          performSyncInternal(meta.session).catch(() => {});
        }
      });
    };
    document.addEventListener('visibilitychange', syncIfStale);
    window.addEventListener('online', syncIfStale);
    return () => {
      document.removeEventListener('visibilitychange', syncIfStale);
      window.removeEventListener('online', syncIfStale);
    };
  }, [performSyncInternal]);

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

  const selectedDayActivity = useMemo(
    () => dailyActivities[selectedEpochDay] ?? null,
    [dailyActivities, selectedEpochDay]
  );

  const dayEntries = useMemo(
    () => mealLogs.filter((e) => e.epochDay === selectedEpochDay),
    [mealLogs, selectedEpochDay]
  );

  const effectiveTargets = useMemo(() => {
    const adjKcal = effectiveCalorieTarget(
      targets.kcal,
      selectedDayActivity,
      Boolean(profile.addActiveBurnToTarget)
    );
    return adjKcal !== targets.kcal ? { ...targets, kcal: adjKcal } : targets;
  }, [targets, selectedDayActivity, profile.addActiveBurnToTarget]);

  const daySummary = useMemo(
    () => aggregateDay(selectedEpochDay, dayEntries, effectiveTargets),
    [selectedEpochDay, dayEntries, effectiveTargets]
  );

  const selectedDayBalance = useMemo(
    () => computeEnergyBalance(daySummary.totals.kcal, selectedDayActivity, profile.goal),
    [daySummary.totals.kcal, selectedDayActivity, profile.goal]
  );

  const saveActivityForDay = useCallback(async (activity: DailyHealthActivity) => {
    const updated = await saveDailyActivity(activity);
    setDailyActivities(updated);
  }, []);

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

  const signUpCloudAccount = useCallback(
    async (email: string, password: string): Promise<SignUpOutcome> => {
      const lang = profileRef.current.language;
      const cleaned = email.trim().toLowerCase();
      if (!cleaned.includes('@') || !cleaned.includes('.')) {
        const msg = t(lang, 'Please enter a valid email address.', 'Bitte gib eine gültige E-Mail-Adresse ein.');
        setCloudSync((prev) => ({ ...prev, lastError: msg }));
        throw new Error(msg);
      }
      if (password.length < 6) {
        const msg = t(lang, 'Password must be at least 6 characters long.', 'Das Passwort muss mindestens 6 Zeichen lang sein.');
        setCloudSync((prev) => ({ ...prev, lastError: msg }));
        throw new Error(msg);
      }
      setCloudSync((prev) => ({ ...prev, isSyncing: true, lastError: null }));
      try {
        const res = await supabaseSignUp(cleaned, password);
        if (res.session) {
          const meta = await loadCloudSyncMetadata();
          await saveCloudSyncMetadata({ ...meta, session: res.session });
          setCloudSync((prev) => ({
            ...prev,
            isSignedIn: true,
            userEmail: res.session!.email,
            pendingEmailConfirmation: null,
          }));
          const summary = await performSyncInternal(res.session);
          return { type: 'SIGNED_IN', email: res.session.email, summary };
        }
        setCloudSync((prev) => ({
          ...prev,
          isSyncing: false,
          pendingEmailConfirmation: res.email,
          lastError: null,
        }));
        return { type: 'CONFIRMATION_EMAIL_SENT', email: res.email };
      } catch (err) {
        const msg = formatSupabaseError(err, lang);
        setCloudSync((prev) => ({ ...prev, isSyncing: false, lastError: msg }));
        throw new Error(msg);
      }
    },
    [performSyncInternal]
  );

  const signInCloudAccount = useCallback(
    async (email: string, password: string): Promise<CloudSyncSummary> => {
      const lang = profileRef.current.language;
      setCloudSync((prev) => ({ ...prev, isSyncing: true, lastError: null }));
      try {
        const session = await supabaseSignIn(email, password);
        const meta = await loadCloudSyncMetadata();
        await saveCloudSyncMetadata({ ...meta, session });
        setCloudSync((prev) => ({
          ...prev,
          isSignedIn: true,
          userEmail: session.email,
          pendingEmailConfirmation: null,
          lastError: null,
        }));
        return await performSyncInternal(session);
      } catch (err) {
        const msg = formatSupabaseError(err, lang);
        setCloudSync((prev) => ({ ...prev, isSyncing: false, lastError: msg }));
        throw new Error(msg);
      }
    },
    [performSyncInternal]
  );

  const resendCloudConfirmation = useCallback(async (email: string) => {
    const lang = profileRef.current.language;
    try {
      await supabaseResendConfirmation(email);
    } catch (err) {
      const msg = formatSupabaseError(err, lang);
      setCloudSync((prev) => ({ ...prev, lastError: msg }));
      throw new Error(msg);
    }
  }, []);

  const signOutCloudAccount = useCallback(async () => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    const meta = await loadCloudSyncMetadata();
    if (meta.session) {
      await supabaseSignOut(meta.session.accessToken);
    }
    await saveCloudSyncMetadata({
      ...meta,
      session: null,
      lastSyncedAtMillis: null,
    });
    setCloudSync((prev) => ({
      ...prev,
      isSignedIn: false,
      userEmail: null,
      isSyncing: false,
      lastSyncedAtMillis: null,
      lastError: null,
      pendingEmailConfirmation: null,
    }));
  }, []);

  const syncCloudNow = useCallback(async () => performSyncInternal(), [performSyncInternal]);

  const updateProfile = useCallback(
    async (next: UserProfile) => {
      const prev = profileRef.current;
      setProfile(next);
      await saveProfile(next);
      // Only trigger cloud profile sync when non-API-key fields changed
      const nonKeyChanged =
        prev.name !== next.name ||
        prev.age !== next.age ||
        prev.weightKg !== next.weightKg ||
        prev.heightCm !== next.heightCm ||
        prev.biologicalSex !== next.biologicalSex ||
        prev.activityLevel !== next.activityLevel ||
        prev.goal !== next.goal ||
        prev.themeMode !== next.themeMode ||
        prev.language !== next.language ||
        prev.aiSpeedMode !== next.aiSpeedMode ||
        prev.forceDemoVision !== next.forceDemoVision ||
        prev.onboardingCompleted !== next.onboardingCompleted;
      if (nonKeyChanged) {
        const meta = await loadCloudSyncMetadata();
        await saveCloudSyncMetadata({ ...meta, profileUpdatedAtMillis: Date.now() });
        scheduleBackgroundSync();
      }
    },
    [scheduleBackgroundSync]
  );

  const updateTargets = useCallback(
    async (next: DailyTargets) => {
      setTargets(next);
      await saveTargets(next);
      const meta = await loadCloudSyncMetadata();
      await saveCloudSyncMetadata({ ...meta, profileUpdatedAtMillis: Date.now() });
      scheduleBackgroundSync();
    },
    [scheduleBackgroundSync]
  );

  const addFood = useCallback(
    async (food: Omit<FoodItem, 'id'> & { id?: number }) => {
      const saved = await insertFood(food);
      setFoods((prev) => {
        const filtered = prev.filter((f) => f.id !== saved.id);
        const next = [...filtered, saved];
        const rank = (s: FoodItem['source']) => (s === 'CUSTOM' ? 0 : s === 'OPEN_FOOD_FACTS' ? 1 : 2);
        next.sort((a, b) => rank(a.source) - rank(b.source) || a.name.localeCompare(b.name));
        return next;
      });
      scheduleBackgroundSync();
      return saved;
    },
    [scheduleBackgroundSync]
  );

  const logMeals = useCallback(
    async (entries: Array<Omit<MealLogEntry, 'id'>>) => {
      const saved = await insertMealLogs(entries);
      setMealLogs((prev) => [...saved, ...prev].sort((a, b) => b.loggedAtMillis - a.loggedAtMillis));
      const meta = await loadCloudSyncMetadata();
      const now = Date.now();
      const edits = { ...meta.mealEditTimestamps };
      const tombstones = { ...meta.mealDeleteTombstones };
      for (const m of saved) {
        const key = mealClientKey(m.epochDay, m.loggedAtMillis);
        edits[key] = now;
        delete tombstones[key];
      }
      await saveCloudSyncMetadata({ ...meta, mealEditTimestamps: edits, mealDeleteTombstones: tombstones });
      scheduleBackgroundSync();
    },
    [scheduleBackgroundSync]
  );

  const editMeal = useCallback(
    async (entry: MealLogEntry) => {
      await updateMealLog(entry);
      setMealLogs((prev) => prev.map((e) => (e.id === entry.id ? entry : e)));
      const meta = await loadCloudSyncMetadata();
      const key = mealClientKey(entry.epochDay, entry.loggedAtMillis);
      const edits = { ...meta.mealEditTimestamps, [key]: Date.now() };
      const tombstones = { ...meta.mealDeleteTombstones };
      delete tombstones[key];
      await saveCloudSyncMetadata({ ...meta, mealEditTimestamps: edits, mealDeleteTombstones: tombstones });
      scheduleBackgroundSync();
    },
    [scheduleBackgroundSync]
  );

  const removeMeal = useCallback(
    async (id: number) => {
      const existing = mealLogs.find((m) => m.id === id);
      await deleteMealLog(id);
      setMealLogs((prev) => prev.filter((e) => e.id !== id));
      if (existing) {
        const meta = await loadCloudSyncMetadata();
        const key = mealClientKey(existing.epochDay, existing.loggedAtMillis);
        const tombstones = { ...meta.mealDeleteTombstones, [key]: Date.now() };
        const edits = { ...meta.mealEditTimestamps };
        delete edits[key];
        await saveCloudSyncMetadata({ ...meta, mealEditTimestamps: edits, mealDeleteTombstones: tombstones });
        scheduleBackgroundSync();
      }
    },
    [mealLogs, scheduleBackgroundSync]
  );

  const markNutrientMastered = useCallback(
    async (type: NutrientType) => {
      const row: NutrientProgress = { type, isMastered: true, lastReviewedAtMillis: Date.now() };
      await saveNutrientProgress(row);
      setProgress((prev) => ({ ...prev, [type]: row }));
      scheduleBackgroundSync();
    },
    [scheduleBackgroundSync]
  );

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
        geminiApiKey: profile.geminiApiKey,
      };
      await saveProfile(restoredProfile);
      await saveTargets(payload.dailyTargets);

      const existingKeys = new Set(
        mealLogs.map((m) => `${m.epochDay}|${m.loggedAtMillis}|${m.foodName}|${Math.round(m.gramsOrMl)}`)
      );
      const newMeals = (payload.mealLogs ?? []).filter(
        (m) => !existingKeys.has(`${m.epochDay}|${m.loggedAtMillis}|${m.foodName}|${Math.round(m.gramsOrMl)}`)
      );
      if (newMeals.length > 0) await insertMealLogs(newMeals);

      const existingFoodKeys = new Set(foods.map((f) => `${f.name.trim().toLowerCase()}|${f.source}`));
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

      const meta = await loadCloudSyncMetadata();
      await saveCloudSyncMetadata({ ...meta, profileUpdatedAtMillis: Date.now() });
      await reloadAll();
      scheduleBackgroundSync();
      return { mealsImported: newMeals.length, foodsImported };
    },
    [foods, mealLogs, profile.geminiApiKey, reloadAll, scheduleBackgroundSync]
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
      selectedDayActivity,
      selectedDayBalance,
      saveActivityForDay,
      chronicShortfalls14d,
      getLongTermReport,
      mealSuggestions,
      toast,
      showToast,
      cloudSync,
      signUpCloudAccount,
      signInCloudAccount,
      resendCloudConfirmation,
      signOutCloudAccount,
      syncCloudNow,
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
      selectedDayActivity,
      selectedDayBalance,
      saveActivityForDay,
      chronicShortfalls14d,
      getLongTermReport,
      mealSuggestions,
      toast,
      showToast,
      cloudSync,
      signUpCloudAccount,
      signInCloudAccount,
      resendCloudConfirmation,
      signOutCloudAccount,
      syncCloudNow,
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
