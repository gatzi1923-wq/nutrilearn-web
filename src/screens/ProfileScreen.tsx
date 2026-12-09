import React, { useRef, useState } from 'react';
import { Download, ExternalLink, Eye, EyeOff, Globe, Key, Save, Upload } from 'lucide-react';
import { TopBar } from '../components/UiPrimitives';
import { localizedActivity, localizedGoal, localizedSex, localizedSpeedMode, localizedTheme, t } from '../domain/i18n';
import { calculateDailyTargets } from '../domain/nutritionCalculator';
import type { ActivityLevel, AiSpeedMode, AppLanguage, BiologicalSex, NutritionGoal, ThemeMode } from '../domain/types';
import { useApp } from '../state/AppContext';

export const ProfileScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { profile, targets, progress, updateProfile, updateTargets, exportBackup, importBackup, showToast } = useApp();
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const masteredCount = Object.values(progress).filter((p) => p.isMastered).length;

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
