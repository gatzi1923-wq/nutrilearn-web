import { ALL_NUTRIENT_TYPES } from './i18n';
import { amountOf, rdaFor } from './nutritionCalculator';
import type {
  DailyNutrientPoint,
  DailyTargets,
  DeficiencyRiskLevel,
  LongTermNutritionReport,
  MealLogEntry,
  NutrientStorageProfile,
  NutrientTrendReport,
  NutrientType,
  TrendWindow,
} from './types';

const MIN_TRACKED_DAYS = 5;
const MIN_KCAL_TRACKED_RATIO = 0.4;
const LOW_THRESHOLD_PCT = 70;

export function storageProfileOf(type: NutrientType): NutrientStorageProfile {
  switch (type) {
    case 'VITAMIN_C':
    case 'VITAMIN_B1':
    case 'VITAMIN_B2':
    case 'VITAMIN_B3':
    case 'VITAMIN_B5':
    case 'VITAMIN_B6':
    case 'VITAMIN_B7':
    case 'POTASSIUM':
    case 'SODIUM':
      return 'WATER_SOLUBLE_DAILY';
    case 'VITAMIN_A':
    case 'VITAMIN_B12':
    case 'VITAMIN_D':
    case 'IRON':
    case 'CALCIUM':
    case 'SELENIUM':
    case 'IODINE':
      return 'LONG_TERM_STORE';
    default:
      return 'MODERATE_STORE';
  }
}

function dailyCreditCap(profile: NutrientStorageProfile): number {
  if (profile === 'WATER_SOLUBLE_DAILY') return 150;
  if (profile === 'MODERATE_STORE') return 225;
  return 300;
}

export function analyzeLongTerm(
  entries: MealLogEntry[],
  targets: DailyTargets,
  endEpochDay: number,
  windowDays: TrendWindow
): LongTermNutritionReport {
  const startDay = endEpochDay - windowDays + 1;
  const byDay = new Map<number, MealLogEntry[]>();
  for (const entry of entries) {
    if (entry.epochDay >= startDay && entry.epochDay <= endEpochDay) {
      const list = byDay.get(entry.epochDay) ?? [];
      list.push(entry);
      byDay.set(entry.epochDay, list);
    }
  }

  const minKcal = Math.max(500, targets.kcal * MIN_KCAL_TRACKED_RATIO);
  const trackedSet = new Set<number>();
  for (let day = startDay; day <= endEpochDay; day++) {
    const dayEntries = byDay.get(day) ?? [];
    const dayKcal = dayEntries.reduce((s, e) => s + e.nutrients.kcal, 0);
    if (dayKcal >= minKcal) trackedSet.add(day);
  }

  const trackedDaysCount = trackedSet.size;
  const hasEnoughData = trackedDaysCount >= MIN_TRACKED_DAYS;

  const reports: NutrientTrendReport[] = ALL_NUTRIENT_TYPES.map((type) => {
    const storage = storageProfileOf(type);
    const cap = dailyCreditCap(storage);
    const rda = Math.max(0.001, rdaFor(targets, type));

    const dailyPoints: DailyNutrientPoint[] = [];
    let rawSum = 0;
    let adjSum = 0;
    let daysBelowLow = 0;
    let currentStreak = 0;
    let longestLowStreak = 0;

    for (let day = startDay; day <= endEpochDay; day++) {
      const dayEntries = byDay.get(day) ?? [];
      const consumed = dayEntries.reduce((s, e) => s + amountOf(e.nutrients, type), 0);
      const pct = (consumed / rda) * 100;
      const isTrackedDay = trackedSet.has(day);
      dailyPoints.push({ epochDay: day, consumed, percentOfRda: pct, isTrackedDay });

      if (isTrackedDay) {
        rawSum += pct;
        adjSum += Math.min(pct, cap);
        if (pct < LOW_THRESHOLD_PCT) {
          daysBelowLow++;
          currentStreak++;
          longestLowStreak = Math.max(longestLowStreak, currentStreak);
        } else {
          currentStreak = 0;
        }
      }
    }

    const rawAveragePercent = trackedDaysCount > 0 ? rawSum / trackedDaysCount : 0;
    const adjustedAveragePercent = trackedDaysCount > 0 ? adjSum / trackedDaysCount : 0;
    const lowRatio = trackedDaysCount > 0 ? daysBelowLow / trackedDaysCount : 0;

    let riskLevel: DeficiencyRiskLevel = 'INSUFFICIENT_DATA';
    if (hasEnoughData) {
      if (adjustedAveragePercent < 55 && lowRatio >= 0.7) {
        riskLevel = 'HIGH_RISK';
      } else if (adjustedAveragePercent < 70 && lowRatio >= 0.6) {
        riskLevel = 'CHRONIC_DEFICIT';
      } else if (adjustedAveragePercent < 85 || lowRatio >= 0.45) {
        riskLevel = 'WATCH';
      } else {
        riskLevel = 'HEALTHY';
      }
    }

    return {
      type,
      storageProfile: storage,
      windowDays,
      trackedDays: trackedDaysCount,
      daysBelowLow,
      longestLowStreak,
      rawAveragePercent,
      adjustedAveragePercent,
      riskLevel,
      dailyPoints,
    };
  });

  const riskOrder: Record<DeficiencyRiskLevel, number> = {
    HIGH_RISK: 0,
    CHRONIC_DEFICIT: 1,
    WATCH: 2,
    HEALTHY: 3,
    INSUFFICIENT_DATA: 4,
  };
  reports.sort((a, b) => {
    const diff = riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
    return diff !== 0 ? diff : a.adjustedAveragePercent - b.adjustedAveragePercent;
  });

  return {
    windowDays,
    trackedDaysCount,
    hasEnoughData,
    nutrientReports: reports,
  };
}
