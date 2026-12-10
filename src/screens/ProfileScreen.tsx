import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cloud,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Key,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Save,
  Upload,
} from 'lucide-react';
import { TopBar } from '../components/UiPrimitives';
import {
  buildAppleHealthPullShortcutUrl,
  buildAppleHealthPushShortcutUrl,
  buildHealthCallbackUrlTemplate,
  buildHealthNutritionPayload,
} from '../domain/healthBalance';
import { localizedActivity, localizedGoal, localizedSex, localizedSpeedMode, localizedTheme, t } from '../domain/i18n';
import { calculateDailyTargets } from '../domain/nutritionCalculator';
import type { ActivityLevel, AiSpeedMode, AppLanguage, BiologicalSex, NutritionGoal, ThemeMode } from '../domain/types';
import { useApp } from '../state/AppContext';

export const ProfileScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const {
    profile,
    targets,
    progress,
    daySummary,
    selectedEpochDay,
    cloudSync,
    signUpCloudAccount,
    signInCloudAccount,
    resendCloudConfirmation,
    signOutCloudAccount,
    syncCloudNow,
    updateProfile,
    updateTargets,
    exportBackup,
    importBackup,
    showToast,
  } = useApp();
  const lang = profile.language;

  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age));
  const [weight, setWeight] = useState(String(profile.weightKg));
  const [height, setHeight] = useState(String(profile.heightCm));
  const [sex, setSex] = useState<BiologicalSex>(profile.biologicalSex);
  const [activity, setActivity] = useState<ActivityLevel>(profile.activityLevel);
  const [goal, setGoal] = useState<NutritionGoal>(profile.goal);

  const [kcal, setKcal] = useState(String(Math.round(targets.kcal)));
  const [protein, setProtein] = useState(String(Math.round(targets.proteinG)));
  const [carbs, setCarbs] = useState(String(Math.round(targets.carbsG)));
  const [fat, setFat] = useState(String(Math.round(targets.fatG)));

  const [apiKey, setApiKey] = useState(profile.geminiApiKey);
  const [showKey, setShowKey] = useState(false);

  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudPassword, setCloudPassword] = useState('');
  const [showCloudPassword, setShowCloudPassword] = useState(false);
  const [isCreateAccount, setIsCreateAccount] = useState(false);
  const [showShortcutsGuide, setShowShortcutsGuide] = useState(false);

  // Keep form inputs synced when a cloud pull updates profile or targets
  useEffect(() => {
    setName(profile.name);
    setAge(String(profile.age));
    setWeight(String(profile.weightKg));
    setHeight(String(profile.heightCm));
    setSex(profile.biologicalSex);
    setActivity(profile.activityLevel);
    setGoal(profile.goal);
  }, [profile]);

  useEffect(() => {
    setKcal(String(Math.round(targets.kcal)));
    setProtein(String(Math.round(targets.proteinG)));
    setCarbs(String(Math.round(targets.carbsG)));
    setFat(String(Math.round(targets.fatG)));
  }, [targets]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const masteredCount = Object.values(progress).filter((p) => p.isMastered).length;

  const formatSyncedTime = (ts: number | null) => {
    if (!ts) return t(lang, 'Ready to sync', 'Bereit zum Synchronisieren');
    const d = new Date(ts);
    const pad = (n: number) => String(n).padStart(2, '0');
    const formatted = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}. ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    return t(lang, `Last synced: ${formatted}`, `Zuletzt synchronisiert: ${formatted}`);
  };

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title={t(lang, 'Profile & Targets', 'Profil & Ziele')} lang={lang} onBack={onBack} />

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Mastery summary */}
        <section className="p-4 rounded-3xl bg-nutri-50 dark:bg-nutri-900/40 border border-nutri-200 dark:border-nutri-800 flex items-center justify-between">
          <div>
            <div className="font-bold text-sm">{profile.name || 'NutriLearn'}</div>
            <div className="text-xs text-slate-500">
              {t(lang, `${masteredCount} of 24 micronutrients mastered`, `${masteredCount} von 24 Mikronährstoffen gemeistert`)}
            </div>
          </div>
          <img src="./apple-touch-icon.png" alt="NutriLearn" className="w-11 h-11 rounded-2xl shadow-sm" />
        </section>

        {/* Cloud Account & Multi-Device Sync (same Supabase account as Android) */}
        {cloudSync.isConfigured && (
          <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm">
              {cloudSync.isSignedIn ? (
                <CheckCircle2 className="w-4 h-4 text-nutri-600" />
              ) : (
                <Cloud className="w-4 h-4 text-nutri-600" />
              )}
              {t(lang, 'Cloud Account & Multi-Device Sync', 'Cloud-Konto & Geräte-Synchronisierung')}
            </div>

            {cloudSync.isSignedIn ? (
              <>
                <div className="text-xs font-bold text-nutri-700 dark:text-nutri-300">
                  {t(lang, `Signed in as ${cloudSync.userEmail ?? ''}`, `Angemeldet als ${cloudSync.userEmail ?? ''}`)}
                </div>
                <div className="text-xs text-slate-500">
                  {cloudSync.isSyncing
                    ? t(lang, 'Syncing meals, foods & targets...', 'Synchronisiere Mahlzeiten, Lebensmittel & Ziele...')
                    : formatSyncedTime(cloudSync.lastSyncedAtMillis)}
                </div>
                <p className="text-[11px] text-slate-500">
                  {t(
                    lang,
                    'Syncs automatically across Android and iOS/Web devices signed into this account. Your Gemini API key stays strictly local on each device.',
                    'Synchronisiert automatisch zwischen Android- und iOS/Web-Geräten dieses Kontos. Dein Gemini API-Schlüssel bleibt streng lokal auf jedem Gerät.'
                  )}
                </p>
                {cloudSync.lastError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs">
                    {cloudSync.lastError}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={cloudSync.isSyncing}
                    onClick={async () => {
                      try {
                        const summary = await syncCloudNow();
                        const total = summary.mealsPulled + summary.mealsPushed + summary.mealsDeleted + summary.foodsSynced;
                        showToast(
                          total === 0
                            ? t(lang, 'Already up to date!', 'Alles bereits aktuell!')
                            : t(
                                lang,
                                `Synced! ${summary.mealsPulled} pulled, ${summary.mealsPushed} uploaded.`,
                                `Synchronisiert! ${summary.mealsPulled} geladen, ${summary.mealsPushed} hochgeladen.`
                              )
                        );
                      } catch {
                        // error shown inline
                      }
                    }}
                    className="py-2.5 rounded-xl bg-nutri-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {cloudSync.isSyncing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    {t(lang, 'Sync Now', 'Synchronisieren')}
                  </button>
                  <button
                    disabled={cloudSync.isSyncing}
                    onClick={async () => {
                      await signOutCloudAccount();
                      showToast(
                        t(
                          lang,
                          'Signed out (local meals stay safely on this device).',
                          'Abgemeldet (lokale Mahlzeiten bleiben auf diesem Gerät).'
                        )
                      );
                    }}
                    className="py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    {t(lang, 'Sign Out', 'Abmelden')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-500">
                  {t(
                    lang,
                    'Sign in with the same NutriLearn account as your Android phone (or create a free account) to sync meals, scanned products, and targets automatically.',
                    'Melde dich mit demselben NutriLearn-Konto wie auf deinem Android-Handy an (oder erstelle ein kostenloses Konto), um Mahlzeiten, gescannte Produkte und Ziele automatisch zu synchronisieren.'
                  )}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateAccount(false)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      !isCreateAccount
                        ? 'bg-nutri-500 text-white border-nutri-500'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t(lang, 'Sign In', 'Anmelden')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreateAccount(true)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      isCreateAccount
                        ? 'bg-nutri-500 text-white border-nutri-500'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t(lang, 'Create Account', 'Konto erstellen')}
                  </button>
                </div>

                {cloudSync.pendingEmailConfirmation && (
                  <div className="p-3 rounded-2xl bg-nutri-50 dark:bg-nutri-900/40 border border-nutri-200 dark:border-nutri-800 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-nutri-800 dark:text-nutri-200">
                      <Mail className="w-4 h-4" />
                      {t(lang, 'Confirm your email', 'E-Mail bestätigen')}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {t(
                        lang,
                        `We sent a confirmation link to ${cloudSync.pendingEmailConfirmation}. Tap the link in your inbox, then sign in below.`,
                        `Wir haben einen Bestätigungslink an ${cloudSync.pendingEmailConfirmation} gesendet. Klicke auf den Link im Postfach und melde dich danach unten an.`
                      )}
                    </p>
                    <button
                      type="button"
                      disabled={cloudSync.isSyncing}
                      onClick={async () => {
                        try {
                          await resendCloudConfirmation(cloudSync.pendingEmailConfirmation!);
                          showToast(
                            t(
                              lang,
                              'Confirmation email re-sent! Check your inbox.',
                              'Bestätigungs-E-Mail erneut gesendet! Prüfe dein Postfach.'
                            )
                          );
                        } catch {
                          // error shown inline
                        }
                      }}
                      className="text-xs font-bold text-nutri-700 dark:text-nutri-300 underline"
                    >
                      {t(lang, 'Resend confirmation email', 'Bestätigungs-E-Mail erneut senden')}
                    </button>
                  </div>
                )}

                {cloudSync.lastError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs">
                    {cloudSync.lastError}
                  </div>
                )}

                <input
                  type="email"
                  autoComplete="email"
                  value={cloudEmail}
                  onChange={(e) => setCloudEmail(e.target.value)}
                  disabled={cloudSync.isSyncing}
                  placeholder={t(lang, 'Email address', 'E-Mail-Adresse')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />

                <div className="relative">
                  <input
                    type={showCloudPassword ? 'text' : 'password'}
                    autoComplete={isCreateAccount ? 'new-password' : 'current-password'}
                    value={cloudPassword}
                    onChange={(e) => setCloudPassword(e.target.value)}
                    disabled={cloudSync.isSyncing}
                    placeholder={
                      isCreateAccount
                        ? t(lang, 'Password (min. 6 characters)', 'Passwort (mind. 6 Zeichen)')
                        : t(lang, 'Password', 'Passwort')
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCloudPassword((s) => !s)}
                    className="absolute right-2.5 top-2.5 text-slate-400"
                  >
                    {showCloudPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  disabled={cloudSync.isSyncing || !cloudEmail.trim() || cloudPassword.length < 6}
                  onClick={async () => {
                    try {
                      if (isCreateAccount) {
                        const outcome = await signUpCloudAccount(cloudEmail, cloudPassword);
                        if (outcome.type === 'CONFIRMATION_EMAIL_SENT') {
                          showToast(
                            t(
                              lang,
                              `Confirmation email sent to ${outcome.email}!`,
                              `Bestätigungs-E-Mail an ${outcome.email} gesendet!`
                            )
                          );
                        } else {
                          showToast(
                            t(
                              lang,
                              `Account created & synced (${outcome.summary.mealsPushed} meals uploaded)!`,
                              `Konto erstellt & synchronisiert (${outcome.summary.mealsPushed} Mahlzeiten hochgeladen)!`
                            )
                          );
                        }
                      } else {
                        const summary = await signInCloudAccount(cloudEmail, cloudPassword);
                        showToast(
                          t(
                            lang,
                            `Signed in & synced! ${summary.mealsPulled} pulled, ${summary.mealsPushed} uploaded.`,
                            `Angemeldet & synchronisiert! ${summary.mealsPulled} geladen, ${summary.mealsPushed} hochgeladen.`
                          )
                        );
                      }
                    } catch {
                      // error shown inline
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-nutri-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {cloudSync.isSyncing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isCreateAccount
                    ? t(lang, 'Create Account', 'Konto erstellen')
                    : t(lang, 'Sign In & Sync', 'Anmelden & Synchronisieren')}
                </button>
              </>
            )}
          </section>
        )}

        {/* Health Apps & Activity Bridge (Apple Health, Mi Fitness, Google Fit, Garmin, Strava, etc.) */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Activity className="w-4 h-4 text-nutri-600" />
            {t(lang, 'Health Apps (Apple Health, Mi Fitness, Google Fit)', 'Health-Apps (Apple Health, Mi Fitness, Google Fit)')}
          </div>
          <p className="text-xs text-slate-500">
            {t(
              lang,
              'Compare your logged intake against burned calories, steps & workouts from Apple Health, Mi Fitness, Google Fit, Garmin, Strava, or Zepp. On iPhone, connect your fitness app to Apple Health and use the 1-tap Apple Shortcuts bridge below — or enter stats manually anytime.',
              'Vergleiche deine Kalorienaufnahme mit verbrannten Kalorien, Schritten & Trainings aus Apple Health, Mi Fitness, Google Fit, Garmin, Strava oder Zepp. Verbinde auf dem iPhone deine Fitness-App mit Apple Health und nutze die 1-Klick-Kurzbefehle unten – oder trage Werte manuell ein.'
            )}
          </p>

          {/* Show/Hide Health Card Toggle */}
          <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
            <div>
              <div className="text-xs font-bold">
                {t(lang, 'Show Energy Balance card on Today', 'Energiebilanz-Karte auf Heute anzeigen')}
              </div>
              <div className="text-[11px] text-slate-500">
                {t(lang, 'Off = cleaner Today screen', 'Aus = aufgeräumterer Heute-Bildschirm')}
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile.showHealthCardOnToday !== false}
              onChange={(e) => updateProfile({ ...profile, showHealthCardOnToday: e.target.checked })}
              className="w-4 h-4 accent-nutri-500"
            />
          </label>

          {/* Comparison-only vs Add Active Burn Toggle */}
          <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
            <div>
              <div className="text-xs font-bold">
                {t(lang, 'Add active burn to daily calorie target', 'Aktive Kalorien zum Tagesziel addieren')}
              </div>
              <div className="text-[11px] text-slate-500">
                {t(lang, 'Off = comparison only (static calorie goal)', 'Aus = nur Vergleich (festes Kalorienziel)')}
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(profile.addActiveBurnToTarget)}
              onChange={(e) => updateProfile({ ...profile, addActiveBurnToTarget: e.target.checked })}
              className="w-4 h-4 accent-nutri-500"
            />
          </label>

          {/* Two-Way Apple Shortcuts + Universal Copy Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={buildAppleHealthPullShortcutUrl()}
              className="py-2.5 px-2 rounded-xl bg-nutri-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 text-center"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              {t(lang, 'Pull Health Data', 'Aktivität laden')}
            </a>
            <a
              href={buildAppleHealthPushShortcutUrl(daySummary.totals, selectedEpochDay)}
              className="py-2.5 px-2 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 text-xs font-bold flex items-center justify-center gap-1.5 text-center"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              {t(lang, 'Send Meals', 'Mahlzeiten senden')}
            </a>
          </div>

          <button
            type="button"
            onClick={async () => {
              const json = JSON.stringify(buildHealthNutritionPayload(daySummary.totals, selectedEpochDay), null, 2);
              try {
                await navigator.clipboard.writeText(json);
                showToast(t(lang, 'Copied today’s macros JSON', 'Heutige Makros als JSON kopiert'));
              } catch {
                showToast(t(lang, 'Copy unavailable in this browser', 'Kopieren in diesem Browser nicht verfügbar'));
              }
            }}
            className="w-full py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            {t(lang, 'Copy Today’s Macros (Any Tracker / Automation)', 'Heutige Makros kopieren (für beliebige Tracker)')}
          </button>

          {/* Collapsible 60-Second Universal Setup Guide */}
          <button
            type="button"
            onClick={() => setShowShortcutsGuide((s) => !s)}
            className="w-full flex items-center justify-between pt-1 text-xs font-bold text-nutri-700 dark:text-nutri-300"
          >
            <span>{t(lang, '60-Second Setup Guide (Apple Health, Mi Fitness, Google Fit…)', '60-Sekunden-Anleitung (Apple Health, Mi Fitness, Google Fit…)')}</span>
            {showShortcutsGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showShortcutsGuide && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                {t(lang, '1. Link your fitness tracker to Apple Health (iPhone)', '1. Fitness-App mit Apple Health verbinden (iPhone)')}
              </div>
              <p>
                {t(
                  lang,
                  'In Mi Fitness (Profile → Third-party data), Google Fit (Settings), Garmin Connect, Strava, or Zepp, turn ON Apple Health sync so all your burned calories & steps land in Apple Health automatically.',
                  'Aktiviere in Mi Fitness (Profil → Drittanbieterdaten), Google Fit (Einstellungen), Garmin Connect, Strava oder Zepp die Apple-Health-Synchronisierung.'
                )}
              </p>

              <div className="font-bold text-slate-800 dark:text-slate-100">
                {t(lang, '2. Pull Shortcut: "NutriLearn Health Sync"', '2. Laden-Kurzbefehl: „NutriLearn Health Sync“')}
              </div>
              <p>
                {t(
                  lang,
                  'In Apple Shortcuts, create a shortcut named "NutriLearn Health Sync" that finds today’s Active Energy, Resting Energy, and Steps from Apple Health, then opens this URL:',
                  'Erstelle in Apple Kurzbefehle einen Kurzbefehl „NutriLearn Health Sync“, der heutige Aktivitätsenergie, Ruheenergie und Schritte aus Apple Health liest und diese URL öffnet:'
                )}
              </p>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-950 font-mono text-[10px] break-all border border-slate-200 dark:border-slate-800">
                {buildHealthCallbackUrlTemplate(window.location.href)}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const tpl = buildHealthCallbackUrlTemplate(window.location.href);
                  try {
                    await navigator.clipboard.writeText(tpl);
                    showToast(t(lang, 'Callback URL template copied!', 'Callback-URL-Vorlage kopiert!'));
                  } catch {
                    showToast(t(lang, 'Could not copy automatically', 'Konnte nicht automatisch kopiert werden'));
                  }
                }}
                className="text-[11px] font-bold text-nutri-700 dark:text-nutri-300 underline"
              >
                {t(lang, 'Copy Callback URL (also works with Tasker / MacroDroid / IFTTT)', 'Callback-URL kopieren (klappt auch mit Tasker / MacroDroid / IFTTT)')}
              </button>

              <div className="font-bold text-slate-800 dark:text-slate-100">
                {t(lang, '3. Two-Way Push Shortcut: "NutriLearn Log to Health"', '3. Senden-Kurzbefehl: „NutriLearn Log to Health“')}
              </div>
              <p>
                {t(
                  lang,
                  'Create a shortcut named "NutriLearn Log to Health" → Get Dictionary from Shortcut Input → Log Health Sample for Dietary Energy (kcal), Protein (proteinG), Carbohydrates (carbsG), Total Fat (fatG), and Dietary Fiber (fiberG).',
                  'Erstelle einen Kurzbefehl „NutriLearn Log to Health“ → Wörterbuch aus Kurzbefehl-Eingabe abrufen → Gesundheitsdaten protokollieren für Nahrungsenergie (kcal), Eiweiß (proteinG), Kohlenhydrate (carbsG), Fett (fatG) & Ballaststoffe (fiberG).'
                )}
              </p>
            </div>
          )}
        </section>

        {/* Language & Theme */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Globe className="w-4 h-4 text-nutri-600" />
            {t(lang, 'Language & Appearance', 'Sprache & Darstellung')}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['ENGLISH', 'GERMAN'] as AppLanguage[]).map((l) => (
              <button
                key={l}
                onClick={() => updateProfile({ ...profile, language: l })}
                className={`py-2.5 rounded-xl text-xs font-bold border ${
                  profile.language === l
                    ? 'bg-nutri-500 text-white border-nutri-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {l === 'ENGLISH' ? 'English' : 'Deutsch'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['SYSTEM', 'LIGHT', 'DARK'] as ThemeMode[]).map((m) => (
              <button
                key={m}
                onClick={() => updateProfile({ ...profile, themeMode: m })}
                className={`py-2 rounded-xl text-xs font-semibold border ${
                  profile.themeMode === m
                    ? 'bg-nutri-500 text-white border-nutri-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {localizedTheme(m, lang)}
              </button>
            ))}
          </div>
        </section>

        {/* Gemini AI Key */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold text-sm">
              <Key className="w-4 h-4 text-nutri-600" />
              {t(lang, 'Gemini AI Key (Free)', 'Gemini KI-Schlüssel (Kostenlos)')}
            </span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-nutri-600 flex items-center gap-1"
            >
              AI Studio <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <p className="text-xs text-slate-500">
            {t(
              lang,
              'Stored privately on your phone only (never exported in backups). Enables live AI Meal Vision & Gemini AI Chef.',
              'Wird nur lokal auf deinem Handy gespeichert (nie in Backups exportiert). Aktiviert KI-Fotoanalyse & KI-Koch.'
            )}
          </p>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-mono"
            />
            <button onClick={() => setShowKey((s) => !s)} className="absolute right-2.5 top-2.5 text-slate-400">
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="space-y-1.5">
            {(['FAST_FLASH', 'ULTRA_FAST_LITE', 'DEEP_HYDROGEN'] as AiSpeedMode[]).map((sm) => (
              <button
                key={sm}
                onClick={() => updateProfile({ ...profile, aiSpeedMode: sm })}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border ${
                  profile.aiSpeedMode === sm
                    ? 'border-nutri-500 bg-nutri-50 dark:bg-nutri-900/40 text-nutri-800 dark:text-nutri-200'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {localizedSpeedMode(sm, lang)}
              </button>
            ))}
          </div>
          <button
            onClick={async () => {
              await updateProfile({ ...profile, geminiApiKey: apiKey.trim() });
              showToast(t(lang, 'Gemini API key saved', 'Gemini-Schlüssel gespeichert'));
            }}
            className="w-full py-2.5 rounded-xl bg-nutri-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {t(lang, 'Save API Key', 'Schlüssel speichern')}
          </button>
        </section>

        {/* Body Metrics */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm">{t(lang, 'Body Profile & RDA Calculator', 'Körperprofil & Bedarfsrechner')}</h3>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(lang, 'Name', 'Name')}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder={t(lang, 'Age', 'Alter')} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="kg" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="cm" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['MALE', 'FEMALE'] as BiologicalSex[]).map((s) => (
              <button
                key={s}
                onClick={() => setSex(s)}
                className={`py-2 rounded-xl text-xs font-bold border ${
                  sex === s ? 'bg-nutri-500 text-white border-nutri-500' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {localizedSex(s, lang)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'ATHLETE'] as ActivityLevel[]).map((a) => (
              <button
                key={a}
                onClick={() => setActivity(a)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                  activity === a ? 'bg-nutri-500 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {localizedActivity(a, lang)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['LOSE', 'MAINTAIN', 'GAIN'] as NutritionGoal[]).map((g) => (
              <button
                key={g}
                onClick={() => setGoal(g)}
                className={`py-2 rounded-xl text-xs font-bold border ${
                  goal === g ? 'bg-nutri-500 text-white border-nutri-500' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {localizedGoal(g, lang)}
              </button>
            ))}
          </div>
          <button
            onClick={async () => {
              const nextProfile = {
                ...profile,
                name: name.trim(),
                age: Math.max(12, Number(age) || 26),
                weightKg: Math.max(30, Number(weight) || 74),
                heightCm: Math.max(120, Number(height) || 176),
                biologicalSex: sex,
                activityLevel: activity,
                goal,
              };
              const calc = calculateDailyTargets(nextProfile);
              await updateProfile(nextProfile);
              await updateTargets(calc);
              setKcal(String(Math.round(calc.kcal)));
              setProtein(String(Math.round(calc.proteinG)));
              setCarbs(String(Math.round(calc.carbsG)));
              setFat(String(Math.round(calc.fatG)));
              showToast(t(lang, 'Profile & targets recalculated', 'Profil & Ziele neu berechnet'));
            }}
            className="w-full py-2.5 rounded-xl bg-nutri-500 text-white text-xs font-bold"
          >
            {t(lang, 'Save & Recalculate Targets', 'Speichern & Ziele berechnen')}
          </button>
        </section>

        {/* Custom Macro Targets */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm">{t(lang, 'Custom Daily Targets', 'Eigene Tagesziele')}</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">kcal</label>
              <input type="number" value={kcal} onChange={(e) => setKcal(e.target.value)} className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">{t(lang, 'Protein (g)', 'Eiweiß (g)')}</label>
              <input type="number" value={protein} onChange={(e) => setProtein(e.target.value)} className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">{t(lang, 'Carbs (g)', 'Kohlenhydrate (g)')}</label>
              <input type="number" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">{t(lang, 'Fat (g)', 'Fett (g)')}</label>
              <input type="number" value={fat} onChange={(e) => setFat(e.target.value)} className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
          </div>
          <button
            onClick={async () => {
              await updateTargets({
                ...targets,
                kcal: Math.max(800, Number(kcal) || targets.kcal),
                proteinG: Math.max(20, Number(protein) || targets.proteinG),
                carbsG: Math.max(0, Number(carbs) || targets.carbsG),
                fatG: Math.max(15, Number(fat) || targets.fatG),
              });
              showToast(t(lang, 'Custom targets saved', 'Tagesziele gespeichert'));
            }}
            className="w-full py-2.5 rounded-xl bg-nutri-100 dark:bg-nutri-900/60 text-nutri-700 dark:text-nutri-300 text-xs font-bold"
          >
            {t(lang, 'Save Custom Targets', 'Ziele speichern')}
          </button>
        </section>

        {/* JSON Backup & Restore (Android-Compatible!) */}
        <section className="p-4 rounded-3xl bg-white dark:bg-[#16201b] border border-slate-200/70 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm">{t(lang, 'Backup & Restore (JSON)', 'Sicherung & Wiederherstellung (JSON)')}</h3>
          <p className="text-xs text-slate-500">
            {t(
              lang,
              'Compatible with NutriLearn Android & iPhone. Exports all meals, targets, scanned products, and learning progress (excludes API key).',
              'Kompatibel mit NutriLearn Android & iPhone. Exportiert alle Mahlzeiten, Ziele, gescannten Produkte und Lernfortschritte (ohne API-Schlüssel).'
            )}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const raw = await f.text();
                const stats = await importBackup(raw);
                showToast(
                  t(
                    lang,
                    `Restored ${stats.mealsImported} meals & ${stats.foodsImported} foods`,
                    `${stats.mealsImported} Mahlzeiten & ${stats.foodsImported} Produkte wiederhergestellt`
                  )
                );
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Invalid backup file');
              }
              e.target.value = '';
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                const json = exportBackup();
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `nutrilearn-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                showToast(t(lang, 'Backup exported', 'Backup exportiert'));
              }}
              className="py-2.5 rounded-xl bg-nutri-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              {t(lang, 'Export JSON', 'Exportieren')}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              {t(lang, 'Import JSON', 'Importieren')}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
