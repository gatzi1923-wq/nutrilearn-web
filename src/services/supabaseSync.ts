import { DEFAULT_USER_PROFILE } from '../data/db';
import { defaultDailyTargets } from '../domain/nutritionCalculator';
import type {
  AiSpeedMode,
  AppLanguage,
  DailyTargets,
  FoodItem,
  FoodSource,
  MealLogEntry,
  MealSlot,
  NutrientProfile,
  NutrientProgress,
  NutrientType,
  UserProfile,
} from '../domain/types';

export const SUPABASE_URL = 'https://pphtrepypwunuosnvcoa.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_otKCccBdLswgsZohnAhxhA_lO5FAyGx';

export interface CloudAccountSession {
  userId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  expiresAtEpochSeconds: number;
}

export interface CloudSyncLocalMetadata {
  session: CloudAccountSession | null;
  lastSyncedAtMillis: number | null;
  profileUpdatedAtMillis: number;
  mealEditTimestamps: Record<string, number>;
  mealDeleteTombstones: Record<string, number>;
}

export const EMPTY_CLOUD_SYNC_METADATA: CloudSyncLocalMetadata = {
  session: null,
  lastSyncedAtMillis: null,
  profileUpdatedAtMillis: 0,
  mealEditTimestamps: {},
  mealDeleteTombstones: {},
};

export interface CloudSyncState {
  isConfigured: boolean;
  isSignedIn: boolean;
  userEmail: string | null;
  isSyncing: boolean;
  lastSyncedAtMillis: number | null;
  lastError: string | null;
  pendingEmailConfirmation: string | null;
}

export interface CloudSyncSummary {
  mealsPushed: number;
  mealsPulled: number;
  mealsDeleted: number;
  foodsSynced: number;
  progressSynced: number;
}

export type SignUpOutcome =
  | { type: 'SIGNED_IN'; email: string; summary: CloudSyncSummary }
  | { type: 'CONFIRMATION_EMAIL_SENT'; email: string };

export interface RemoteProfileDto {
  user_id: string;
  profile_json: Record<string, unknown>;
  targets_json: DailyTargets;
  updated_at_millis: number;
}

export interface RemoteMealLogDto {
  user_id: string;
  client_key: string;
  epoch_day: number;
  logged_at_millis: number;
  meal_slot: string;
  food_name: string;
  grams_or_ml: number;
  unit: string;
  mix_summary: string | null;
  nutrients_json: NutrientProfile;
  updated_at_millis: number;
  deleted_at_millis: number | null;
}

export interface RemoteFoodDto {
  user_id: string;
  food_key: string;
  barcode: string | null;
  name: string;
  brand: string | null;
  category: string;
  source: string;
  food_json: Omit<FoodItem, 'id'>;
  updated_at_millis: number;
}

export interface RemoteLearningProgressDto {
  user_id: string;
  nutrient_type: string;
  is_mastered: boolean;
  last_reviewed_at_millis: number;
}

export function mealClientKey(epochDay: number, loggedAtMillis: number): string {
  return `${epochDay}_${loggedAtMillis}`;
}

export function foodSyncKey(food: Pick<FoodItem, 'barcode' | 'source' | 'name'>): string {
  const barcode = (food.barcode ?? '').trim();
  if (barcode) return `barcode:${barcode}`;
  return `${food.source.toLowerCase()}:${food.name.trim().toLowerCase()}`;
}

function toAndroidAiSpeedMode(mode: AiSpeedMode): string {
  return mode === 'ULTRA_FAST_LITE' ? 'ULTRA_FAST' : 'BALANCED';
}

function fromRemoteAiSpeedMode(raw: unknown): AiSpeedMode {
  if (raw === 'ULTRA_FAST' || raw === 'ULTRA_FAST_LITE') return 'ULTRA_FAST_LITE';
  if (raw === 'DEEP_HYDROGEN') return 'DEEP_HYDROGEN';
  return 'FAST_FLASH';
}

function normalizeNutrientProfile(raw: unknown): NutrientProfile {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    kcal: Number(obj.kcal ?? 0) || 0,
    proteinG: Number(obj.proteinG ?? 0) || 0,
    carbsG: Number(obj.carbsG ?? 0) || 0,
    fatG: Number(obj.fatG ?? 0) || 0,
    fiberG: Number(obj.fiberG ?? 0) || 0,
    micronutrients:
      obj.micronutrients && typeof obj.micronutrients === 'object'
        ? (obj.micronutrients as Partial<Record<NutrientType, number>>)
        : {},
    micronutrientNote: typeof obj.micronutrientNote === 'string' ? obj.micronutrientNote : null,
  };
}

function mealsDiffer(local: MealLogEntry, remote: RemoteMealLogDto): boolean {
  if (local.foodName !== remote.food_name) return true;
  if (local.mealSlot !== remote.meal_slot) return true;
  if (Math.abs(local.gramsOrMl - remote.grams_or_ml) > 0.05) return true;
  if (local.unit !== remote.unit) return true;
  if (Math.abs(local.nutrients.kcal - (remote.nutrients_json?.kcal ?? 0)) > 0.2) return true;
  return false;
}

function toRemoteMealDto(userId: string, clientKey: string, entry: MealLogEntry, updatedAtMillis: number): RemoteMealLogDto {
  return {
    user_id: userId,
    client_key: clientKey,
    epoch_day: entry.epochDay,
    logged_at_millis: entry.loggedAtMillis,
    meal_slot: entry.mealSlot,
    food_name: entry.foodName,
    grams_or_ml: entry.gramsOrMl,
    unit: entry.unit || 'g',
    mix_summary: entry.mixSummary ?? null,
    nutrients_json: entry.nutrients,
    updated_at_millis: updatedAtMillis,
    deleted_at_millis: null,
  };
}

function toLocalMealInput(remote: RemoteMealLogDto): Omit<MealLogEntry, 'id'> {
  const validSlots: MealSlot[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];
  const slot = validSlots.includes(remote.meal_slot as MealSlot) ? (remote.meal_slot as MealSlot) : 'SNACK';
  return {
    epochDay: Number(remote.epoch_day),
    loggedAtMillis: Number(remote.logged_at_millis),
    mealSlot: slot,
    foodName: String(remote.food_name ?? 'Meal'),
    gramsOrMl: Number(remote.grams_or_ml ?? 100) || 100,
    unit: String(remote.unit ?? 'g'),
    mixSummary: remote.mix_summary ?? null,
    photoUri: null,
    nutrients: normalizeNutrientProfile(remote.nutrients_json),
  };
}

export interface MealSyncPlan {
  toInsertLocally: Array<Omit<MealLogEntry, 'id'>>;
  toUpdateLocally: MealLogEntry[];
  toDeleteLocalIds: number[];
  toPushRemotely: RemoteMealLogDto[];
}

export function planMealSync(params: {
  userId: string;
  localMeals: MealLogEntry[];
  remoteMeals: RemoteMealLogDto[];
  localEditTimestamps: Record<string, number>;
  localDeleteTombstones: Record<string, number>;
}): MealSyncPlan {
  const localByKey = new Map<string, MealLogEntry>();
  for (const m of params.localMeals) localByKey.set(mealClientKey(m.epochDay, m.loggedAtMillis), m);
  const remoteByKey = new Map<string, RemoteMealLogDto>();
  for (const r of params.remoteMeals) remoteByKey.set(r.client_key, r);

  const allKeys = new Set<string>([
    ...localByKey.keys(),
    ...remoteByKey.keys(),
    ...Object.keys(params.localDeleteTombstones),
  ]);

  const toInsertLocally: Array<Omit<MealLogEntry, 'id'>> = [];
  const toUpdateLocally: MealLogEntry[] = [];
  const toDeleteLocalIds: number[] = [];
  const toPushRemotely: RemoteMealLogDto[] = [];

  for (const key of allKeys) {
    const local = localByKey.get(key);
    const remote = remoteByKey.get(key);
    const localDeletedAt = params.localDeleteTombstones[key];
    const localUpdatedAt = local ? Math.max(local.loggedAtMillis, params.localEditTimestamps[key] ?? 0) : 0;

    if (remote && remote.deleted_at_millis != null) {
      const remoteDeleteTs = Math.max(remote.updated_at_millis, remote.deleted_at_millis);
      if (local && remoteDeleteTs >= localUpdatedAt) {
        toDeleteLocalIds.push(local.id);
        continue;
      }
      if (!local) continue;
      toPushRemotely.push(toRemoteMealDto(params.userId, key, local, localUpdatedAt));
      continue;
    }

    if (!local && localDeletedAt != null) {
      if (remote && localDeletedAt >= remote.updated_at_millis) {
        toPushRemotely.push({
          ...remote,
          updated_at_millis: localDeletedAt,
          deleted_at_millis: localDeletedAt,
        });
      }
      continue;
    }

    if (local && !remote) {
      toPushRemotely.push(toRemoteMealDto(params.userId, key, local, localUpdatedAt));
      continue;
    }

    if (!local && remote) {
      toInsertLocally.push(toLocalMealInput(remote));
      continue;
    }

    if (local && remote) {
      if (remote.updated_at_millis > localUpdatedAt && mealsDiffer(local, remote)) {
        toUpdateLocally.push({
          ...toLocalMealInput(remote),
          id: local.id,
          foodId: local.foodId,
          photoUri: local.photoUri,
        });
      } else if (localUpdatedAt > remote.updated_at_millis && mealsDiffer(local, remote)) {
        toPushRemotely.push(toRemoteMealDto(params.userId, key, local, localUpdatedAt));
      }
    }
  }

  return { toInsertLocally, toUpdateLocally, toDeleteLocalIds, toPushRemotely };
}

export function planFoodSync(params: {
  userId: string;
  localFoods: FoodItem[];
  remoteFoods: RemoteFoodDto[];
  nowMillis: number;
}): { toInsertLocally: Array<Omit<FoodItem, 'id'>>; toPushRemotely: RemoteFoodDto[] } {
  const syncableLocal = params.localFoods.filter((f) => f.source !== 'SEEDED');
  const localByKey = new Map<string, FoodItem>();
  for (const f of syncableLocal) localByKey.set(foodSyncKey(f), f);
  const remoteByKey = new Map<string, RemoteFoodDto>();
  for (const r of params.remoteFoods) remoteByKey.set(r.food_key, r);

  const toInsertLocally: Array<Omit<FoodItem, 'id'>> = [];
  const toPushRemotely: RemoteFoodDto[] = [];

  for (const [key, local] of localByKey) {
    if (!remoteByKey.has(key)) {
      const { id: _id, ...foodWithoutId } = local;
      toPushRemotely.push({
        user_id: params.userId,
        food_key: key,
        barcode: local.barcode ?? null,
        name: local.name,
        brand: local.brand ?? null,
        category: local.category || 'Custom Foods',
        source: local.source,
        food_json: foodWithoutId,
        updated_at_millis: params.nowMillis,
      });
    }
  }

  for (const [key, remote] of remoteByKey) {
    if (!localByKey.has(key) && remote.food_json?.name) {
      const src = (remote.food_json.source || remote.source || 'CUSTOM') as FoodSource;
      toInsertLocally.push({
        name: String(remote.food_json.name),
        brand: remote.food_json.brand ?? remote.brand ?? null,
        category: String(remote.food_json.category ?? remote.category ?? 'Custom Foods'),
        per100Unit: String(remote.food_json.per100Unit ?? 'g'),
        defaultServingLabel: String(remote.food_json.defaultServingLabel ?? '100 g'),
        defaultServingGrams: Number(remote.food_json.defaultServingGrams ?? 100) || 100,
        barcode: remote.food_json.barcode ?? remote.barcode ?? null,
        source: src === 'SEEDED' ? 'CUSTOM' : src,
        nutrientsPer100: normalizeNutrientProfile(remote.food_json.nutrientsPer100),
      });
    }
  }

  return { toInsertLocally, toPushRemotely };
}

export function planLearningProgressSync(params: {
  userId: string;
  localProgress: Record<NutrientType, NutrientProgress>;
  remoteProgress: RemoteLearningProgressDto[];
}): { toUpsertLocally: NutrientProgress[]; toPushRemotely: RemoteLearningProgressDto[] } {
  const remoteByType = new Map<NutrientType, RemoteLearningProgressDto>();
  for (const r of params.remoteProgress) {
    if (r.nutrient_type) remoteByType.set(r.nutrient_type as NutrientType, r);
  }
  const allTypes = new Set<NutrientType>([
    ...(Object.keys(params.localProgress) as NutrientType[]),
    ...remoteByType.keys(),
  ]);

  const toUpsertLocally: NutrientProgress[] = [];
  const toPushRemotely: RemoteLearningProgressDto[] = [];

  for (const type of allTypes) {
    const local = params.localProgress[type];
    const remote = remoteByType.get(type);
    const mergedMastered = Boolean(local?.isMastered) || Boolean(remote?.is_mastered);
    const mergedReviewed = Math.max(local?.lastReviewedAtMillis ?? 0, remote?.last_reviewed_at_millis ?? 0);

    if (!local || local.isMastered !== mergedMastered || (local.lastReviewedAtMillis ?? 0) !== mergedReviewed) {
      toUpsertLocally.push({ type, isMastered: mergedMastered, lastReviewedAtMillis: mergedReviewed });
    }
    if (!remote || remote.is_mastered !== mergedMastered || remote.last_reviewed_at_millis !== mergedReviewed) {
      toPushRemotely.push({
        user_id: params.userId,
        nutrient_type: type,
        is_mastered: mergedMastered,
        last_reviewed_at_millis: mergedReviewed,
      });
    }
  }

  return { toUpsertLocally, toPushRemotely };
}

export function planProfileSync(params: {
  userId: string;
  localProfile: UserProfile;
  localTargets: DailyTargets;
  localProfileUpdatedAtMillis: number;
  remoteProfile: RemoteProfileDto | null;
  nowMillis: number;
}): {
  applyRemoteProfile?: UserProfile;
  applyRemoteTargets?: DailyTargets;
  remoteUpdatedAtMillis?: number;
  pushToRemote?: RemoteProfileDto;
} {
  const buildPushDto = (ts: number): RemoteProfileDto => ({
    user_id: params.userId,
    profile_json: {
      name: params.localProfile.name || 'Explorer',
      age: params.localProfile.age,
      biologicalSex: params.localProfile.biologicalSex,
      weightKg: params.localProfile.weightKg,
      heightCm: params.localProfile.heightCm,
      activityLevel: params.localProfile.activityLevel,
      goal: params.localProfile.goal,
      themeMode: params.localProfile.themeMode,
      useDynamicColor: true,
      forceDemoVision: params.localProfile.forceDemoVision,
      aiSpeedMode: toAndroidAiSpeedMode(params.localProfile.aiSpeedMode),
      language: params.localProfile.language,
    },
    targets_json: params.localTargets,
    updated_at_millis: ts,
  });

  if (!params.remoteProfile) {
    const ts = params.localProfileUpdatedAtMillis > 0 ? params.localProfileUpdatedAtMillis : params.nowMillis;
    return { pushToRemote: buildPushDto(ts) };
  }

  if (params.remoteProfile.updated_at_millis > params.localProfileUpdatedAtMillis) {
    const raw = params.remoteProfile.profile_json ?? {};
    const { geminiApiKey: _ignored, ...safeRaw } = raw;
    const mergedProfile: UserProfile = {
      ...DEFAULT_USER_PROFILE,
      ...(safeRaw as Partial<UserProfile>),
      aiSpeedMode: fromRemoteAiSpeedMode(raw.aiSpeedMode),
      geminiApiKey: params.localProfile.geminiApiKey, // Strictly preserved on device!
      onboardingCompleted: true,
    };
    const fallbackTargets = defaultDailyTargets(mergedProfile.biologicalSex);
    const rt = params.remoteProfile.targets_json;
    const mergedTargets: DailyTargets = {
      kcal: Number(rt?.kcal ?? fallbackTargets.kcal) || fallbackTargets.kcal,
      proteinG: Number(rt?.proteinG ?? fallbackTargets.proteinG) || fallbackTargets.proteinG,
      carbsG: Number(rt?.carbsG ?? fallbackTargets.carbsG) || fallbackTargets.carbsG,
      fatG: Number(rt?.fatG ?? fallbackTargets.fatG) || fallbackTargets.fatG,
      fiberG: Number(rt?.fiberG ?? fallbackTargets.fiberG) || fallbackTargets.fiberG,
      micronutrientRdas: {
        ...fallbackTargets.micronutrientRdas,
        ...(rt?.micronutrientRdas ?? {}),
      },
    };
    return {
      applyRemoteProfile: mergedProfile,
      applyRemoteTargets: mergedTargets,
      remoteUpdatedAtMillis: params.remoteProfile.updated_at_millis,
    };
  }

  if (params.localProfileUpdatedAtMillis > params.remoteProfile.updated_at_millis) {
    return { pushToRemote: buildPushDto(params.localProfileUpdatedAtMillis) };
  }

  return {};
}

export function formatSupabaseError(err: unknown, language: AppLanguage): string {
  const isDe = language === 'GERMAN';
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const lower = raw.toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('load failed')) {
    return isDe
      ? 'Keine Internetverbindung – deine Mahlzeiten sind lokal gespeichert und synchronisieren sobald du online bist.'
      : 'No internet connection — your meals are saved locally and will sync once online.';
  }
  if (lower.includes('email not confirmed')) {
    return isDe
      ? 'Bitte bestätige zuerst deine E-Mail über den Link in deinem Postfach und melde dich danach an.'
      : 'Please confirm your email first by clicking the link in your inbox, then sign in.';
  }
  if (lower.includes('invalid login credentials')) {
    return isDe ? 'Ungültige E-Mail-Adresse oder falsches Passwort.' : 'Invalid email or password.';
  }
  if (lower.includes('already registered') || lower.includes('already been registered')) {
    return isDe
      ? 'Ein Konto mit dieser E-Mail existiert bereits. Bitte melde dich an.'
      : 'An account with this email already exists. Try signing in instead.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak_password')) {
    return isDe ? 'Das Passwort muss mindestens 6 Zeichen lang sein.' : 'Password must be at least 6 characters long.';
  }
  if (lower.includes('rate limit') || lower.includes('(429)')) {
    return isDe
      ? 'Zu viele Anfragen. Bitte warte eine Minute und versuche es erneut.'
      : 'Too many requests. Please wait a minute and try again.';
  }
  return raw || (isDe ? 'Cloud-Synchronisierung fehlgeschlagen' : 'Cloud sync failed');
}

class SupabaseHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function parseErrorResponse(res: Response): Promise<SupabaseHttpError> {
  const text = await res.text().catch(() => '');
  const m =
    text.match(/"msg"\s*:\s*"([^"]+)"/) ??
    text.match(/"error_description"\s*:\s*"([^"]+)"/) ??
    text.match(/"message"\s*:\s*"([^"]+)"/);
  return new SupabaseHttpError(res.status, m?.[1] ?? `Cloud sync error (${res.status})`);
}

function parseTokenResponse(
  data: Record<string, unknown>,
  fallbackEmail: string
): CloudAccountSession | null {
  const accessToken = typeof data.access_token === 'string' && data.access_token ? data.access_token : null;
  const refreshToken = typeof data.refresh_token === 'string' && data.refresh_token ? data.refresh_token : null;
  const userObj = (data.user && typeof data.user === 'object' ? data.user : null) as Record<string, unknown> | null;
  const userId =
    (typeof userObj?.id === 'string' && userObj.id) ||
    (typeof data.id === 'string' && data.id) ||
    null;
  const email =
    (typeof userObj?.email === 'string' && userObj.email) ||
    (typeof data.email === 'string' && data.email) ||
    fallbackEmail;
  if (!accessToken || !refreshToken || !userId) return null;
  const expiresIn = Number(data.expires_in ?? 3600) || 3600;
  const expiresAt = Number(data.expires_at ?? 0) || Math.floor(Date.now() / 1000) + expiresIn;
  return {
    userId,
    email,
    accessToken,
    refreshToken,
    expiresAtEpochSeconds: expiresAt,
  };
}

export async function supabaseSignUp(email: string, password: string): Promise<{ session: CloudAccountSession | null; email: string }> {
  const cleanedEmail = email.trim().toLowerCase();
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ email: cleanedEmail, password }),
  });
  if (!res.ok) throw await parseErrorResponse(res);
  const data = (await res.json()) as Record<string, unknown>;
  return { session: parseTokenResponse(data, cleanedEmail), email: cleanedEmail };
}

export async function supabaseSignIn(email: string, password: string): Promise<CloudAccountSession> {
  const cleanedEmail = email.trim().toLowerCase();
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ email: cleanedEmail, password }),
  });
  if (!res.ok) throw await parseErrorResponse(res);
  const data = (await res.json()) as Record<string, unknown>;
  const session = parseTokenResponse(data, cleanedEmail);
  if (!session) throw new Error('Sign-in failed: missing session');
  return session;
}

export async function supabaseRefreshSession(session: CloudAccountSession): Promise<CloudAccountSession> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ refresh_token: session.refreshToken }),
  });
  if (!res.ok) throw await parseErrorResponse(res);
  const data = (await res.json()) as Record<string, unknown>;
  const refreshed = parseTokenResponse(data, session.email);
  if (!refreshed) throw new Error('Session expired — please sign in again.');
  return refreshed;
}

export async function supabaseFetchUserFromToken(accessToken: string): Promise<{ userId: string; email: string } | null> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as Record<string, unknown>;
  const userId = typeof data.id === 'string' ? data.id : '';
  const email = typeof data.email === 'string' ? data.email : '';
  return userId && email ? { userId, email } : null;
}

export async function supabaseResendConfirmation(email: string): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/resend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ type: 'signup', email: email.trim().toLowerCase() }),
  });
  if (!res.ok) throw await parseErrorResponse(res);
}

export async function supabaseSignOut(accessToken: string): Promise<void> {
  await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  }).catch(() => {
    // ignore logout network errors
  });
}

async function restGet<T>(path: string, accessToken: string): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) throw await parseErrorResponse(res);
  return (await res.json()) as T;
}

async function restUpsert(path: string, accessToken: string, rows: unknown[]): Promise<void> {
  if (rows.length === 0) return;
  const batchSize = 100;
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${accessToken}`,
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(chunk),
    });
    if (!res.ok) throw await parseErrorResponse(res);
  }
}

export async function fetchAllRemoteData(session: CloudAccountSession): Promise<{
  profiles: RemoteProfileDto[];
  meals: RemoteMealLogDto[];
  foods: RemoteFoodDto[];
  progress: RemoteLearningProgressDto[];
}> {
  const uid = encodeURIComponent(session.userId);
  const [profiles, meals, foods, progress] = await Promise.all([
    restGet<RemoteProfileDto[]>(`nutrilearn_profiles?select=*&user_id=eq.${uid}`, session.accessToken),
    restGet<RemoteMealLogDto[]>(
      `nutrilearn_meal_logs?select=*&user_id=eq.${uid}&order=logged_at_millis.asc`,
      session.accessToken
    ),
    restGet<RemoteFoodDto[]>(`nutrilearn_foods?select=*&user_id=eq.${uid}`, session.accessToken),
    restGet<RemoteLearningProgressDto[]>(
      `nutrilearn_learning_progress?select=*&user_id=eq.${uid}`,
      session.accessToken
    ),
  ]);
  return { profiles, meals, foods, progress };
}

export async function pushRemoteChanges(
  session: CloudAccountSession,
  changes: {
    profile?: RemoteProfileDto;
    meals: RemoteMealLogDto[];
    foods: RemoteFoodDto[];
    progress: RemoteLearningProgressDto[];
  }
): Promise<void> {
  if (changes.profile) {
    await restUpsert('nutrilearn_profiles?on_conflict=user_id', session.accessToken, [changes.profile]);
  }
  if (changes.meals.length > 0) {
    await restUpsert('nutrilearn_meal_logs?on_conflict=user_id,client_key', session.accessToken, changes.meals);
  }
  if (changes.foods.length > 0) {
    await restUpsert('nutrilearn_foods?on_conflict=user_id,food_key', session.accessToken, changes.foods);
  }
  if (changes.progress.length > 0) {
    await restUpsert(
      'nutrilearn_learning_progress?on_conflict=user_id,nutrient_type',
      session.accessToken,
      changes.progress
    );
  }
}

export function isSessionExpiringSoon(session: CloudAccountSession): boolean {
  return Math.floor(Date.now() / 1000) >= session.expiresAtEpochSeconds - 60;
}

export function isUnauthorizedError(err: unknown): boolean {
  return err instanceof SupabaseHttpError && err.status === 401;
}
