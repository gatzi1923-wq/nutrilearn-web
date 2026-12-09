import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { localizedActivity, localizedGoal, localizedSex, t } from '../domain/i18n';
import { calculateDailyTargets } from '../domain/nutritionCalculator';
import type { ActivityLevel, AppLanguage, BiologicalSex, NutritionGoal, UserProfile } from '../domain/types';
import { useApp } from '../state/AppContext';

export const OnboardingScreen: React.FC = () => {
  const { profile, updateProfile, updateTargets } = useApp();
  const [lang, setLang] = useState<AppLanguage>(profile.language);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age));
  const [weight, setWeight] = useState(String(profile.weightKg));
  const [height, setHeight] = useState(String(profile.heightCm));
  const [sex, setSex] = useState<BiologicalSex>(profile.biologicalSex);
  const [activity, setActivity] = useState<ActivityLevel>(profile.activityLevel);
  const [goal, setGoal] = useState<NutritionGoal>(profile.goal);

  const previewProfile: UserProfile = useMemo(
    () => ({
      ...profile,
      name: name.trim(),
      age: Math.max(12, Math.min(100, Number(age) || 26)),
      weightKg: Math.max(30, Math.min(250, Number(weight) || 74)),
      heightCm: Math.max(120, Math.min(230, Number(height) || 176)),
      biologicalSex: sex,
      activityLevel: activity,
      goal,
      language: lang,
      onboardingCompleted: true,
    }),
    [profile, name, age, weight, height, sex, activity, goal, lang]
  );

  const previewTargets = useMemo(() => calculateDailyTargets(previewProfile), [previewProfile]);

  return (
    <div className="min-h-dvh pt-safe pb-safe px-5 py-6 max-w-lg mx-auto flex flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="./apple-touch-icon.png" alt="NutriLearn" className="w-12 h-12 rounded-2xl shadow-sm" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">NutriLearn</h1>
              <p className="text-xs text-slate-500">
                {t(lang, 'Macros + 24 Micronutrients', 'Makros + 24 Mikronährstoffe')}
              </p>
            </div>
          </div>
          <div className="flex gap-1 p-1 rounded-full bg-slate-200/70 dark:bg-slate-800">
            {(['ENGLISH', 'GERMAN'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  lang === l ? 'bg-nutri-500 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {l === 'ENGLISH' ? 'EN' : 'DE'}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-[#16201b] shadow-sm border border-slate-200/70 dark:border-slate-800 space-y-3.5">
          <h2 className="font-bold text-base">{t(lang, 'Personalize Your Daily Targets', 'Deine Tagesziele berechnen')}</h2>

          <input
            placeholder={t(lang, 'Your first name (optional)', 'Dein Vorname (optional)')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">{t(lang, 'Age', 'Alter')}</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">{t(lang, 'Weight (kg)', 'Gewicht (kg)')}</label>
              <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">{t(lang, 'Height (cm)', 'Größe (cm)')}</label>
              <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 mb-1.5">{t(lang, 'Biological Sex (for accurate RDAs)', 'Biologisches Geschlecht (für genaue Bedarfe)')}</div>
            <div className="grid grid-cols-2 gap-2">
              {(['MALE', 'FEMALE'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSex(s)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    sex === s
                      ? 'bg-nutri-500 text-white border-nutri-500'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {localizedSex(s, lang)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 mb-1.5">{t(lang, 'Activity Level', 'Aktivitätslevel')}</div>
            <div className="flex flex-wrap gap-1.5">
              {(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'ATHLETE'] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setActivity(a)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    activity === a ? 'bg-nutri-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {localizedActivity(a, lang)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 mb-1.5">{t(lang, 'Goal', 'Ziel')}</div>
            <div className="grid grid-cols-3 gap-2">
              {(['LOSE', 'MAINTAIN', 'GAIN'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGoal(g)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    goal === g
                      ? 'bg-nutri-500 text-white border-nutri-500'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {localizedGoal(g, lang)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-nutri-50 dark:bg-nutri-900/40 border border-nutri-200 dark:border-nutri-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-nutri-700 dark:text-nutri-300 font-semibold">
              {t(lang, 'Calculated Daily Target', 'Berechnetes Tagesziel')}
            </div>
            <div className="text-2xl font-extrabold text-nutri-800 dark:text-nutri-100">{previewTargets.kcal} kcal</div>
          </div>
          <div className="text-right text-xs font-semibold text-slate-600 dark:text-slate-300 space-y-0.5">
            <div>
              {t(lang, 'Protein', 'Eiweiß')}: {previewTargets.proteinG}g
            </div>
            <div>
              {t(lang, 'Carbs', 'Kohlenhydrate')}: {previewTargets.carbsG}g
            </div>
            <div>
              {t(lang, 'Fat', 'Fett')}: {previewTargets.fatG}g
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={async () => {
          await updateProfile(previewProfile);
          await updateTargets(previewTargets);
        }}
        className="w-full py-4 rounded-2xl bg-nutri-500 text-white font-bold text-base shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition"
      >
        <Check className="w-5 h-5" />
        {t(lang, 'Start Tracking', 'Jetzt starten')}
      </button>
    </div>
  );
};
