import React, { useEffect, useState } from 'react';
import { ArrowLeft, Share, User, X } from 'lucide-react';
import { t } from '../domain/i18n';
import type { AppLanguage, DailyNutrientPoint } from '../domain/types';

export const TopBar: React.FC<{
  title: React.ReactNode;
  lang: AppLanguage;
  onOpenProfile?: () => void;
  onBack?: () => void;
  right?: React.ReactNode;
}> = ({ title, lang, onOpenProfile, onBack, right }) => (
  <header className="sticky top-0 z-30 pt-safe bg-white/85 dark:bg-[#121a16]/85 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800/70">
    <div className="max-w-lg mx-auto h-14 px-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        {onBack ? (
          <button
            onClick={onBack}
            aria-label={t(lang, 'Back', 'Zurück')}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : onOpenProfile ? (
          <button
            onClick={onOpenProfile}
            aria-label={t(lang, 'Open Profile', 'Profil öffnen')}
            className="w-9 h-9 rounded-full bg-nutri-100 dark:bg-nutri-900/70 text-nutri-700 dark:text-nutri-300 flex items-center justify-center active:scale-95 transition shadow-sm"
          >
            <User className="w-5 h-5" />
          </button>
        ) : null}
        <div className="font-bold text-lg tracking-tight truncate">{title}</div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  </header>
);

export const CalorieRing: React.FC<{ consumed: number; target: number; lang: AppLanguage }> = ({
  consumed,
  target,
  lang,
}) => {
  const safeTarget = Math.max(1, target);
  const progress = Math.min(1, Math.max(0, consumed / safeTarget));
  const over = consumed > safeTarget * 1.05;
  const r = 54;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - progress);
  const remaining = Math.round(target - consumed);

  return (
    <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          strokeWidth="12"
          className="stroke-slate-200/80 dark:stroke-slate-800"
        />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dashOffset}
          className={`transition-all duration-500 ${over ? 'stroke-rose-500' : 'stroke-nutri-500'}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-extrabold leading-none">{Math.round(consumed)}</span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">/ {Math.round(target)} kcal</span>
        <span
          className={`text-[10px] font-semibold mt-1 ${remaining < 0 ? 'text-rose-500' : 'text-nutri-600 dark:text-nutri-400'}`}
        >
          {remaining >= 0
            ? `${remaining} ${t(lang, 'left', 'übrig')}`
            : `+${Math.abs(remaining)} ${t(lang, 'over', 'drüber')}`}
        </span>
      </div>
    </div>
  );
};

export const MacroBar: React.FC<{
  label: string;
  consumed: number;
  target: number;
  barClass: string;
}> = ({ label, consumed, target, barClass }) => {
  const pct = Math.min(100, Math.max(0, (consumed / Math.max(1, target)) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">{label}</span>
        <span className="font-semibold">
          {Math.round(consumed)}g <span className="text-slate-400 font-normal">/ {Math.round(target)}g</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-300 ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const SparklineChart: React.FC<{ points: DailyNutrientPoint[]; height?: number }> = ({
  points,
  height = 56,
}) => {
  const n = Math.max(1, points.length);
  const w = 280;
  const gap = 3;
  const barW = Math.max(3, (w - gap * (n - 1)) / n);
  const maxVal = 150;
  const lineY = height - (70 / maxVal) * height;

  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height }}>
      <line
        x1={0}
        y1={lineY}
        x2={w}
        y2={lineY}
        stroke="currentColor"
        strokeDasharray="4 3"
        className="text-slate-300 dark:text-slate-700"
        strokeWidth={1}
      />
      {points.map((pt, idx) => {
        const clamped = Math.min(maxVal, Math.max(0, pt.percentOfRda));
        const h = pt.isTrackedDay ? Math.max(3, (clamped / maxVal) * height) : 3;
        const x = idx * (barW + gap);
        const y = height - h;
        const fill = !pt.isTrackedDay
          ? 'fill-slate-200 dark:fill-slate-800'
          : pt.percentOfRda < 70
            ? 'fill-amber-500'
            : 'fill-nutri-500';
        return <rect key={pt.epochDay} x={x} y={y} width={barW} height={h} rx={2} className={fill} />;
      })}
    </svg>
  );
};

export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-lg max-h-[90dvh] bg-white dark:bg-[#151e19] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
          {title && (
            <div className="w-full px-5 pt-2 pb-1 flex items-center justify-between">
              <h2 className="text-lg font-bold">{title}</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
        <div className="overflow-y-auto px-5 pb-6 pt-2 flex-1">{children}</div>
      </div>
    </div>
  );
};

export const IosInstallBanner: React.FC<{ lang: AppLanguage }> = ({ lang }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem('nutrilearn_ios_banner_dismissed') === '1';
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as unknown as { standalone?: boolean }).standalone);
    if (isIos && !isStandalone && !dismissed) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;
  return (
    <div className="mx-4 mt-3 p-3 rounded-2xl bg-nutri-50 dark:bg-nutri-900/40 border border-nutri-200 dark:border-nutri-800 flex items-center gap-2.5 text-xs">
      <Share className="w-4 h-4 text-nutri-600 dark:text-nutri-400 shrink-0" />
      <span className="flex-1 text-slate-700 dark:text-slate-200">
        {t(
          lang,
          'Install as an iPhone app: tap Share → Add to Home Screen.',
          'Als iPhone-App installieren: Teilen → Zum Home-Bildschirm.'
        )}
      </span>
      <button
        onClick={() => {
          localStorage.setItem('nutrilearn_ios_banner_dismissed', '1');
          setVisible(false);
        }}
        className="p-1 text-slate-400 hover:text-slate-600"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
