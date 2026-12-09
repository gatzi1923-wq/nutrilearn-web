import React, { useState } from 'react';
import { BookOpen, Calendar, PlusCircle, TrendingUp } from 'lucide-react';
import { t } from './domain/i18n';
import type { NutrientType } from './domain/types';
import { BarcodeScannerView } from './screens/BarcodeScannerView';
import { LearnScreen } from './screens/LearnScreen';
import { LogFoodScreen } from './screens/LogFoodScreen';
import { MealVisionView } from './screens/MealVisionView';
import { NutrientDetailView } from './screens/NutrientDetailView';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { TodayScreen } from './screens/TodayScreen';
import { TrendsScreen } from './screens/TrendsScreen';
import { AppProvider, useApp } from './state/AppContext';

type Tab = 'TODAY' | 'LOG' | 'TRENDS' | 'LEARN';
type Overlay =
  | { type: 'NONE' }
  | { type: 'PROFILE' }
  | { type: 'BARCODE' }
  | { type: 'VISION' }
  | { type: 'NUTRIENT'; nutrient: NutrientType };

const AppShell: React.FC = () => {
  const { ready, profile, toast } = useApp();
  const [tab, setTab] = useState<Tab>('TODAY');
  const [overlay, setOverlay] = useState<Overlay>({ type: 'NONE' });
  const lang = profile.language;

  if (!ready) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3">
        <img src="./apple-touch-icon.png" alt="NutriLearn" className="w-16 h-16 rounded-3xl shadow-md" />
        <div className="text-sm font-bold text-slate-500">NutriLearn</div>
      </div>
    );
  }

  if (!profile.onboardingCompleted) {
    return <OnboardingScreen />;
  }

  const renderContent = () => {
    if (overlay.type === 'PROFILE') {
      return <ProfileScreen onBack={() => setOverlay({ type: 'NONE' })} />;
    }
    if (overlay.type === 'BARCODE') {
      return <BarcodeScannerView onBack={() => setOverlay({ type: 'NONE' })} />;
    }
    if (overlay.type === 'VISION') {
      return (
        <MealVisionView
          onBack={() => setOverlay({ type: 'NONE' })}
          onLogged={() => {
            setOverlay({ type: 'NONE' });
            setTab('TODAY');
          }}
        />
      );
    }
    if (overlay.type === 'NUTRIENT') {
      return <NutrientDetailView type={overlay.nutrient} onBack={() => setOverlay({ type: 'NONE' })} />;
    }

    switch (tab) {
      case 'TODAY':
        return (
          <TodayScreen
            onQuickLog={() => setTab('LOG')}
            onOpenProfile={() => setOverlay({ type: 'PROFILE' })}
            onOpenTrends={() => setTab('TRENDS')}
            onOpenNutrient={(nutrient) => setOverlay({ type: 'NUTRIENT', nutrient })}
          />
        );
      case 'LOG':
        return (
          <LogFoodScreen
            onOpenProfile={() => setOverlay({ type: 'PROFILE' })}
            onOpenBarcode={() => setOverlay({ type: 'BARCODE' })}
            onOpenVision={() => setOverlay({ type: 'VISION' })}
          />
        );
      case 'TRENDS':
        return (
          <TrendsScreen
            onOpenProfile={() => setOverlay({ type: 'PROFILE' })}
            onOpenNutrient={(nutrient) => setOverlay({ type: 'NUTRIENT', nutrient })}
          />
        );
      case 'LEARN':
        return (
          <LearnScreen
            onOpenProfile={() => setOverlay({ type: 'PROFILE' })}
            onOpenNutrient={(nutrient) => setOverlay({ type: 'NUTRIENT', nutrient })}
          />
        );
    }
  };

  const navItems: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'TODAY', label: t(lang, 'Today', 'Heute'), icon: <Calendar className="w-5 h-5" /> },
    { id: 'LOG', label: t(lang, 'Log', 'Erfassen'), icon: <PlusCircle className="w-5 h-5" /> },
    { id: 'TRENDS', label: 'Trends', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'LEARN', label: t(lang, 'Learn', 'Lernen'), icon: <BookOpen className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-dvh">
      {renderContent()}

      {/* Clean 4-tab frosted-glass iOS bottom navigation */}
      {overlay.type === 'NONE' && (
        <nav className="fixed bottom-0 inset-x-0 z-30 pb-safe bg-white/85 dark:bg-[#121a16]/85 backdrop-blur-xl border-t border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-lg mx-auto grid grid-cols-4 h-16">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
                    active ? 'text-nutri-600 dark:text-nutri-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Floating toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-bold shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
