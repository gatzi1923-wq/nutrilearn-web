import { SEEDED_FOODS } from './generated/seededFoods';
import { defaultDailyTargets } from '../domain/nutritionCalculator';
import { enrichCachedOffline, isStaleUnenriched } from '../services/enrichmentEngine';
import type {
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

export async function insertFood(food: Omit<FoodItem, 'id'> & { id?: number }): Promise<FoodItem> {
  const db = await openDb();
  // Deduplicate scanned products by barcode
  if (food.barcode && !food.id) {
    const all = await txRequest<FoodItem[]>(db.transaction('foods', 'readonly').objectStore('foods').getAll());
    const existing = all.find((f) => f.barcode === food.barcode);
    if (existing) {
      const updated: FoodItem = {
        ...food,
        id: existing.id,
        category: existing.source === 'CUSTOM' && existing.category ? existing.category : food.category,
      };
      const tx = db.transaction('foods', 'readwrite');
      tx.objectStore('foods').put(updated);
      await txDone(tx);
      return updated;
    }
  }
  const tx = db.transaction('foods', 'readwrite');
  const store = tx.objectStore('foods');
  const id = (await txRequest(food.id ? store.put(food) : store.add(food))) as number;
  await txDone(tx);
  return { ...food, id };
}

export async function insertMealLogs(entries: Array<Omit<MealLogEntry, 'id'>>): Promise<MealLogEntry[]> {
  const db = await openDb();
  const tx = db.transaction('mealLogs', 'readwrite');
  const store = tx.objectStore('mealLogs');
  const saved: MealLogEntry[] = [];
  for (const e of entries) {
    const id = (await txRequest(store.add(e))) as number;
    saved.push({ ...e, id });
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
  const db = await openDb();
  const tx = db.transaction('learningProgress', 'readwrite');
  tx.objectStore('learningProgress').put(progress);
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
      defaultServingLabel: f.defaultServingLabel,
      defaultServingGrams: f.defaultServingGrams,
      nutrientsPer100: f.nutrientsPer100,
      cachedAtMillis: Date.now(),
    }));
  const payload: NutriLearnBackupPayload = {
    schemaVersion: 1,
    app: 'NutriLearn',
    exportedAtMillis: Date.now(),
    profile: safeProfile,
    dailyTargets: state.targets,
    mealLogs: state.mealLogs.map(({ id: _id, foodId: _fid, photoUri: _p, ...rest }) => rest),
    customFoods,
    scannedProducts,
    learningProgress: Object.values(state.progress),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): NutriLearnBackupPayload {
  const parsed = JSON.parse(raw) as Partial<NutriLearnBackupPayload>;
  if (parsed.app !== 'NutriLearn') {
    throw new Error('Not a valid NutriLearn backup JSON file.');
  }
  if (!parsed.schemaVersion || parsed.schemaVersion > 1) {
    throw new Error('Unsupported backup schema version.');
  }
  return parsed as NutriLearnBackupPayload;
}
