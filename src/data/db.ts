import { SEEDED_FOODS } from './generated/seededFoods';
import { defaultDailyTargets } from '../domain/nutritionCalculator';
import { enrichCachedOffline, isStaleUnenriched } from '../services/enrichmentEngine';
import type { CloudSyncLocalMetadata } from '../services/supabaseSync';
import type {
  DailyHealthActivity,
  DailyTargets,
  FoodItem,
  MealLogEntry,
  NutriLearnBackupPayload,
  NutrientProgress,
  NutrientType,
  UserProfile,
} from '../domain/types';

const DB_NAME = 'nutrilearn_ios_pwa_db';
const DB_VERSION = 1;

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  age: 26,
  weightKg: 74,
  heightCm: 176,
  biologicalSex: 'MALE',
  activityLevel: 'MODERATE',
  goal: 'MAINTAIN',
  themeMode: 'SYSTEM',
  language: 'ENGLISH',
  geminiApiKey: '',
  aiSpeedMode: 'FAST_FLASH',
  forceDemoVision: false,
  addActiveBurnToTarget: false,
  showHealthCardOnToday: true,
  onboardingCompleted: false,
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('foods')) {
        db.createObjectStore('foods', { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains('mealLogs')) {
        const store = db.createObjectStore('mealLogs', { keyPath: 'id', autoIncrement: true });
        store.createIndex('epochDay', 'epochDay', { unique: false });
      }
      if (!db.objectStoreNames.contains('learningProgress')) {
        db.createObjectStore('learningProgress', { keyPath: 'type' });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function loadInitialState(): Promise<{
  foods: FoodItem[];
  mealLogs: MealLogEntry[];
  progress: Record<NutrientType, NutrientProgress>;
  profile: UserProfile;
  targets: DailyTargets;
}> {
  const db = await openDb();

  // 1. Seed missing foods incrementally (zero data loss)
  const existingFoods = await txRequest<FoodItem[]>(
    db.transaction('foods', 'readonly').objectStore('foods').getAll()
  );
  const existingNames = new Set(existingFoods.map((f) => f.name));
  const missing = SEEDED_FOODS.filter((s) => !existingNames.has(s.name));
  if (missing.length > 0) {
    const tx = db.transaction('foods', 'readwrite');
    const store = tx.objectStore('foods');
    for (const item of missing) {
      store.add(item);
    }
    await txDone(tx);
  }

  // 1a. Silently refresh existing SEEDED foods when curated nutrient data improves
  // (e.g., adding Vitamin K2 menaquinones to cheeses, eggs, dairy, meats & fermented foods),
  // preserving existing IDs and never touching CUSTOM or OPEN_FOOD_FACTS items.
  const seedByName = new Map(SEEDED_FOODS.map((s) => [s.name, s]));
  const updatedSeeds: FoodItem[] = [];
  for (const existing of existingFoods) {
    if (existing.source !== 'SEEDED') continue;
    const latest = seedByName.get(existing.name);
    if (!latest) continue;
    if (JSON.stringify(existing.nutrientsPer100) !== JSON.stringify(latest.nutrientsPer100)) {
      updatedSeeds.push({ ...latest, id: existing.id });
    }
  }
  if (updatedSeeds.length > 0) {
    const tx = db.transaction('foods', 'readwrite');
    const store = tx.objectStore('foods');
    for (const item of updatedSeeds) {
      store.put(item);
    }
    await txDone(tx);
  }

  // 1b. Silently re-enrich previously scanned OpenFoodFacts items that had <= 2 micros
  const staleScanned = existingFoods.filter(isStaleUnenriched);
  if (staleScanned.length > 0) {
    const tx = db.transaction('foods', 'readwrite');
    const store = tx.objectStore('foods');
    for (const food of staleScanned) {
      const upgraded = enrichCachedOffline(food);
      if (Object.keys(upgraded.nutrientsPer100.micronutrients).length > Object.keys(food.nutrientsPer100.micronutrients).length) {
        store.put(upgraded);
      }
    }
    await txDone(tx);
  }

  const foods = await txRequest<FoodItem[]>(
    db.transaction('foods', 'readonly').objectStore('foods').getAll()
  );
  foods.sort((a, b) => {
    const rank = (s: FoodItem['source']) => (s === 'CUSTOM' ? 0 : s === 'OPEN_FOOD_FACTS' ? 1 : 2);
    const r = rank(a.source) - rank(b.source);
    return r !== 0 ? r : a.name.localeCompare(b.name);
  });

  const mealLogs = await txRequest<MealLogEntry[]>(
    db.transaction('mealLogs', 'readonly').objectStore('mealLogs').getAll()
  );
  mealLogs.sort((a, b) => b.loggedAtMillis - a.loggedAtMillis);

  const progressList = await txRequest<NutrientProgress[]>(
    db.transaction('learningProgress', 'readonly').objectStore('learningProgress').getAll()
  );
  const progress = Object.fromEntries(progressList.map((p) => [p.type, p])) as Record<NutrientType, NutrientProgress>;

  const metaStore = db.transaction('meta', 'readonly').objectStore('meta');
  const profileRow = await txRequest<{ key: string; value: UserProfile } | undefined>(metaStore.get('profile'));
  const targetsRow = await txRequest<{ key: string; value: DailyTargets } | undefined>(metaStore.get('targets'));

  const profile: UserProfile = { ...DEFAULT_USER_PROFILE, ...(profileRow?.value ?? {}) };
  const targets: DailyTargets = targetsRow?.value ?? defaultDailyTargets(profile.biologicalSex);

  return { foods, mealLogs, progress, profile, targets };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await openDb();
  const tx = db.transaction('meta', 'readwrite');
  tx.objectStore('meta').put({ key: 'profile', value: profile });
  await txDone(tx);
}

export async function saveTargets(targets: DailyTargets): Promise<void> {
  const db = await openDb();
  const tx = db.transaction('meta', 'readwrite');
  tx.objectStore('meta').put({ key: 'targets', value: targets });
  await txDone(tx);
}

export async function loadDailyActivities(): Promise<Record<number, DailyHealthActivity>> {
  const db = await openDb();
  const row = await txRequest<{ key: string; value: Record<string, DailyHealthActivity> } | undefined>(
    db.transaction('meta', 'readonly').objectStore('meta').get('dailyActivities')
  );
  const out: Record<number, DailyHealthActivity> = {};
  if (row?.value && typeof row.value === 'object') {
    for (const [k, v] of Object.entries(row.value)) {
      const day = Number(k);
      if (Number.isFinite(day) && v) out[day] = v;
    }
  }
  return out;
}

export async function saveDailyActivity(activity: DailyHealthActivity): Promise<Record<number, DailyHealthActivity>> {
  const existing = await loadDailyActivities();
  const next: Record<number, DailyHealthActivity> = {
    ...existing,
    [activity.epochDay]: { ...activity, updatedAtMillis: Date.now() },
  };
  const db = await openDb();
  const tx = db.transaction('meta', 'readwrite');
  tx.objectStore('meta').put({ key: 'dailyActivities', value: next });
  await txDone(tx);
  return next;
}

export async function loadCloudSyncMetadata(): Promise<CloudSyncLocalMetadata> {
  const db = await openDb();
  const row = await txRequest<{ key: string; value: Partial<CloudSyncLocalMetadata> } | undefined>(
    db.transaction('meta', 'readonly').objectStore('meta').get('cloudSyncMeta')
  );
  return {
    session: row?.value?.session ?? null,
    lastSyncedAtMillis: row?.value?.lastSyncedAtMillis ?? null,
    profileUpdatedAtMillis: row?.value?.profileUpdatedAtMillis ?? 0,
    mealEditTimestamps: row?.value?.mealEditTimestamps ?? {},
    mealDeleteTombstones: row?.value?.mealDeleteTombstones ?? {},
  };
}

export async function saveCloudSyncMetadata(meta: CloudSyncLocalMetadata): Promise<void> {
  const cutoff = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const prune = (record: Record<string, number>) => {
    const entries = Object.entries(record).filter(([, ts]) => ts >= cutoff);
    return Object.fromEntries(entries.slice(-1000));
  };
  const db = await openDb();
  const tx = db.transaction('meta', 'readwrite');
  tx.objectStore('meta').put({
    key: 'cloudSyncMeta',
    value: {
      ...meta,
      mealEditTimestamps: prune(meta.mealEditTimestamps),
      mealDeleteTombstones: prune(meta.mealDeleteTombstones),
    },
  });
  await txDone(tx);
}

export async function insertFood(food: Omit<FoodItem, 'id'> & { id?: number }): Promise<FoodItem> {
  const db = await openDb();
  const { id: incomingId, ...foodWithoutId } = food;
  const validId = typeof incomingId === 'number' && Number.isFinite(incomingId) && incomingId > 0 ? incomingId : undefined;

  // Deduplicate scanned products by barcode
  if (foodWithoutId.barcode && !validId) {
    const all = await txRequest<FoodItem[]>(db.transaction('foods', 'readonly').objectStore('foods').getAll());
    const existing = all.find((f) => f.barcode === foodWithoutId.barcode);
    if (existing) {
      const updated: FoodItem = {
        ...foodWithoutId,
        id: existing.id,
        category: existing.source === 'CUSTOM' && existing.category ? existing.category : foodWithoutId.category,
      };
      const tx = db.transaction('foods', 'readwrite');
      tx.objectStore('foods').put(updated);
      await txDone(tx);
      return updated;
    }
  }
  const tx = db.transaction('foods', 'readwrite');
  const store = tx.objectStore('foods');
  const id = (await txRequest(
    validId !== undefined ? store.put({ ...foodWithoutId, id: validId }) : store.add(foodWithoutId)
  )) as number;
  await txDone(tx);
  return { ...foodWithoutId, id };
}

export async function insertMealLogs(entries: Array<Omit<MealLogEntry, 'id'> & { id?: number }>): Promise<MealLogEntry[]> {
  const db = await openDb();
  const tx = db.transaction('mealLogs', 'readwrite');
  const store = tx.objectStore('mealLogs');
  const saved: MealLogEntry[] = [];
  for (const e of entries) {
    const { id: _ignoredId, ...cleanEntry } = e;
    const id = (await txRequest(store.add(cleanEntry))) as number;
    saved.push({ ...cleanEntry, id });
  }
  await txDone(tx);
  return saved;
}

export async function updateMealLog(entry: MealLogEntry): Promise<void> {
  const db = await openDb();
  const tx = db.transaction('mealLogs', 'readwrite');
  tx.objectStore('mealLogs').put(entry);
  await txDone(tx);
}

export async function deleteMealLog(id: number): Promise<void> {
  const db = await openDb();
  const tx = db.transaction('mealLogs', 'readwrite');
  tx.objectStore('mealLogs').delete(id);
  await txDone(tx);
}

export async function saveNutrientProgress(progress: NutrientProgress): Promise<void> {
  if (!progress?.type) return;
  const db = await openDb();
  const tx = db.transaction('learningProgress', 'readwrite');
  tx.objectStore('learningProgress').put({
    type: progress.type,
    isMastered: Boolean(progress.isMastered),
    lastReviewedAtMillis: typeof progress.lastReviewedAtMillis === 'number' ? progress.lastReviewedAtMillis : 0,
  });
  await txDone(tx);
}

/**
 * 100% compatible with NutriLearn Android's JSON Backup & Restore schema.
 * Sensitive Gemini API key is NEVER exported and is always preserved on device during restore.
 */
export function buildBackupJson(state: {
  profile: UserProfile;
  targets: DailyTargets;
  mealLogs: MealLogEntry[];
  foods: FoodItem[];
  progress: Record<NutrientType, NutrientProgress>;
}): string {
  const { geminiApiKey: _excluded, ...safeProfile } = state.profile;
  const customFoods = state.foods
    .filter((f) => f.source === 'CUSTOM')
    .map(({ id: _id, ...rest }) => rest);
  const scannedProducts = state.foods
    .filter((f) => f.source === 'OPEN_FOOD_FACTS' && f.barcode)
    .map((f) => ({
      barcode: f.barcode!,
      name: f.name,
      brand: f.brand ?? null,
      per100Unit: f.per100Unit,
      servingLabel: f.defaultServingLabel,
      servingGrams: f.defaultServingGrams,
      defaultServingLabel: f.defaultServingLabel,
      defaultServingGrams: f.defaultServingGrams,
      source: 'OPEN_FOOD_FACTS' as const,
      nutrientsPer100: f.nutrientsPer100,
      cachedAtMillis: Date.now(),
    }));
  const learningProgress = Object.values(state.progress)
    .filter((p) => Boolean(p?.type))
    .map((p) => ({
      type: p.type,
      nutrientType: p.type,
      isMastered: Boolean(p.isMastered),
      lastReviewedAtMillis: p.lastReviewedAtMillis ?? 0,
    }));
  const payload = {
    schemaVersion: 1,
    app: 'NutriLearn',
    exportedAtMillis: Date.now(),
    profile: safeProfile,
    dailyTargets: state.targets,
    mealLogs: state.mealLogs.map(({ id: _id, foodId: _fid, photoUri: _p, ...rest }) => rest),
    customFoods,
    scannedProducts,
    learningProgress,
  };
  return JSON.stringify(payload, null, 2);
}

function normalizeAiSpeedMode(raw: unknown): UserProfile['aiSpeedMode'] {
  if (raw === 'ULTRA_FAST' || raw === 'ULTRA_FAST_LITE') return 'ULTRA_FAST_LITE';
  if (raw === 'DEEP_HYDROGEN') return 'DEEP_HYDROGEN';
  return 'FAST_FLASH';
}

function normalizeNutrientProfile(raw: unknown): FoodItem['nutrientsPer100'] {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    kcal: Number(obj.kcal ?? 0) || 0,
    proteinG: Number(obj.proteinG ?? 0) || 0,
    carbsG: Number(obj.carbsG ?? 0) || 0,
    fatG: Number(obj.fatG ?? 0) || 0,
    fiberG: Number(obj.fiberG ?? 0) || 0,
    micronutrients:
      obj.micronutrients && typeof obj.micronutrients === 'object'
        ? (obj.micronutrients as FoodItem['nutrientsPer100']['micronutrients'])
        : {},
    micronutrientNote: typeof obj.micronutrientNote === 'string' ? obj.micronutrientNote : null,
  };
}

export function parseBackupJson(raw: string): NutriLearnBackupPayload {
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  if (parsed.app !== 'NutriLearn') {
    throw new Error('Not a valid NutriLearn backup JSON file.');
  }
  const schemaVersion = Number(parsed.schemaVersion ?? 0);
  if (!schemaVersion || schemaVersion > 1) {
    throw new Error('Unsupported backup schema version.');
  }

  const rawProfile = (parsed.profile && typeof parsed.profile === 'object'
    ? parsed.profile
    : {}) as Record<string, unknown>;
  const { geminiApiKey: _ignoredKey, ...safeRawProfile } = rawProfile;
  const profile: Omit<UserProfile, 'geminiApiKey'> = {
    ...DEFAULT_USER_PROFILE,
    ...(safeRawProfile as Partial<Omit<UserProfile, 'geminiApiKey'>>),
    aiSpeedMode: normalizeAiSpeedMode(rawProfile.aiSpeedMode),
    onboardingCompleted: true,
  };

  const rawTargets = parsed.dailyTargets as Partial<DailyTargets> | undefined;
  const fallbackTargets = defaultDailyTargets(profile.biologicalSex);
  const dailyTargets: DailyTargets = {
    kcal: Number(rawTargets?.kcal ?? fallbackTargets.kcal) || fallbackTargets.kcal,
    proteinG: Number(rawTargets?.proteinG ?? fallbackTargets.proteinG) || fallbackTargets.proteinG,
    carbsG: Number(rawTargets?.carbsG ?? fallbackTargets.carbsG) || fallbackTargets.carbsG,
    fatG: Number(rawTargets?.fatG ?? fallbackTargets.fatG) || fallbackTargets.fatG,
    fiberG: Number(rawTargets?.fiberG ?? fallbackTargets.fiberG) || fallbackTargets.fiberG,
    micronutrientRdas: {
      ...fallbackTargets.micronutrientRdas,
      ...(rawTargets?.micronutrientRdas ?? {}),
    },
  };

  const mealLogs = Array.isArray(parsed.mealLogs)
    ? parsed.mealLogs
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .map((m) => ({
          epochDay: Number(m.epochDay ?? 0),
          loggedAtMillis: Number(m.loggedAtMillis ?? Date.now()),
          mealSlot: (m.mealSlot as MealLogEntry['mealSlot']) || 'SNACK',
          foodName: String(m.foodName ?? 'Meal'),
          gramsOrMl: Number(m.gramsOrMl ?? 100) || 100,
          unit: String(m.unit ?? 'g'),
          mixSummary: typeof m.mixSummary === 'string' ? m.mixSummary : null,
          nutrients: normalizeNutrientProfile(m.nutrients),
        }))
    : [];

  const customFoods = Array.isArray(parsed.customFoods)
    ? parsed.customFoods
        .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object' && f.name))
        .map((f) => ({
          name: String(f.name),
          brand: typeof f.brand === 'string' ? f.brand : null,
          category: String(f.category ?? 'Custom Foods'),
          per100Unit: String(f.per100Unit ?? 'g'),
          defaultServingLabel: String(f.defaultServingLabel ?? '100 g'),
          defaultServingGrams: Number(f.defaultServingGrams ?? 100) || 100,
          barcode: typeof f.barcode === 'string' ? f.barcode : null,
          source: (f.source as FoodItem['source']) || 'CUSTOM',
          nutrientsPer100: normalizeNutrientProfile(f.nutrientsPer100),
        }))
    : [];

  const scannedProducts = Array.isArray(parsed.scannedProducts)
    ? parsed.scannedProducts
        .filter((sp): sp is Record<string, unknown> => Boolean(sp && typeof sp === 'object' && sp.barcode && sp.name))
        .map((sp) => ({
          barcode: String(sp.barcode),
          name: String(sp.name),
          brand: typeof sp.brand === 'string' ? sp.brand : null,
          per100Unit: String(sp.per100Unit ?? 'g'),
          defaultServingLabel: String(sp.defaultServingLabel ?? sp.servingLabel ?? '100 g'),
          defaultServingGrams: Number(sp.defaultServingGrams ?? sp.servingGrams ?? 100) || 100,
          nutrientsPer100: normalizeNutrientProfile(sp.nutrientsPer100),
          cachedAtMillis: Number(sp.cachedAtMillis ?? Date.now()) || Date.now(),
        }))
    : [];

  // Android exports `nutrientType`, while Web stores under keyPath `type`
  const learningProgress: NutrientProgress[] = Array.isArray(parsed.learningProgress)
    ? parsed.learningProgress
        .filter((lp): lp is Record<string, unknown> => Boolean(lp && typeof lp === 'object'))
        .map((lp) => {
          const nutrientKey = (lp.type ?? lp.nutrientType) as NutrientType | undefined;
          if (!nutrientKey || typeof nutrientKey !== 'string') return null;
          return {
            type: nutrientKey,
            isMastered: Boolean(lp.isMastered),
            lastReviewedAtMillis: typeof lp.lastReviewedAtMillis === 'number' ? lp.lastReviewedAtMillis : 0,
          };
        })
        .filter((lp): lp is NutrientProgress => lp !== null)
    : [];

  return {
    schemaVersion,
    app: 'NutriLearn',
    exportedAtMillis: Number(parsed.exportedAtMillis ?? Date.now()) || Date.now(),
    profile,
    dailyTargets,
    mealLogs,
    customFoods,
    scannedProducts,
    learningProgress,
  };
}
