import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { NUTRIENT_METADATA } from '../data/icmrGuidelines';
import { Translations } from '../data/translations';
import {
  DailyNutritionSummary,
  Language,
  NutrientKey,
  NutrientProgress,
} from '../types/nutrition';

interface NutritionDashboardProps {
  summary: DailyNutritionSummary;
  weeklySummaries: Array<{ date: string; summary: DailyNutritionSummary; isSample: boolean }>;
  selectedDate: string;
  language: Language;
  t: Translations;
  onSelectDate: (date: string) => void;
}

function getStatusStyles(progress: NutrientProgress, t: Translations) {
  if (progress.kind === 'limit') {
    if (progress.sugarStatus === 'within-limit') {
      return {
        label: t.sugarWithinLimit,
        stroke: '#16A34A',
        barBg: 'bg-emerald-600',
        textClass: 'text-emerald-800',
        Icon: CheckCircle2,
      };
    }
    if (progress.sugarStatus === 'near-limit') {
      return {
        label: t.sugarNearLimit,
        stroke: '#D97706',
        barBg: 'bg-amber-500',
        textClass: 'text-amber-800',
        Icon: AlertTriangle,
      };
    }
    return {
      label: t.sugarExceeded,
      stroke: '#DC2626',
      barBg: 'bg-red-600',
      textClass: 'text-red-700',
      Icon: AlertCircle,
    };
  }

  if (progress.status === 'sufficient') {
    return {
      label: t.statusSufficient,
      stroke: '#16A34A',
      barBg: 'bg-emerald-600',
      textClass: 'text-emerald-800',
      Icon: CheckCircle2,
    };
  }
  if (progress.status === 'needs-improvement') {
    return {
      label: t.statusNeedsImprovement,
      stroke: '#D97706',
      barBg: 'bg-amber-500',
      textClass: 'text-amber-800',
      Icon: AlertTriangle,
    };
  }
  return {
    label: t.statusBelowTarget,
    stroke: '#DC2626',
    barBg: 'bg-red-600',
    textClass: 'text-red-700',
    Icon: AlertCircle,
  };
}

interface CircularRingProps {
  percent: number;
  strokeColor: string;
  size?: number;
}

const CircularRing: React.FC<CircularRingProps> = ({
  percent,
  strokeColor,
  size = 76,
}) => {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold font-mono tabular-nums text-slate-900">
          {percent}%
        </span>
      </div>
    </div>
  );
};

export const NutritionDashboard: React.FC<NutritionDashboardProps> = ({
  summary,
  weeklySummaries,
  selectedDate,
  language,
  t,
  onSelectDate,
}) => {
  const macroKeys: NutrientKey[] = ['calories', 'protein', 'carbs', 'fat', 'fiber', 'addedSugar'];
  const mineralKeys: NutrientKey[] = ['iron', 'calcium'];
  const vitaminKeys: NutrientKey[] = ['vitaminA', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE'];
  const chartKeys: NutrientKey[] = [
    'calories',
    'protein',
    'carbs',
    'fiber',
    'iron',
    'calcium',
    'vitaminA',
    'vitaminB12',
    'vitaminC',
    'vitaminD',
    'vitaminE',
  ];

  const renderProgressCard = (key: NutrientKey, useCircular: boolean) => {
    const prog = summary.progress[key];
    const meta = NUTRIENT_METADATA[key];
    const style = getStatusStyles(prog, t);
    const StatusIcon = style.Icon;
    const isLimit = prog.kind === 'limit';

    return (
      <div
        key={key}
        className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 font-medium">
              {isLimit ? t.upperLimit : meta.kind === 'estimated' ? t.badgeEstimated : t.badgeRecommended}
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5 truncate">
              {language === 'te' ? meta.labelTe : meta.labelEn}
            </h3>
          </div>
          {useCircular && (
            <CircularRing percent={prog.percent} strokeColor={style.stroke} size={68} />
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {prog.actual}
              <span className="text-xs font-normal text-slate-500 ml-1">{meta.unit}</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {isLimit ? `${t.upperLimit}: <= ${prog.target}` : `${t.target}: ${prog.target}`} {meta.unit}
            </span>
          </div>

          {/* Horizontal Progress Bar */}
          <div
            className="w-full h-2 rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.min(100, prog.percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={language === 'te' ? meta.labelTe : meta.labelEn}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${style.barBg}`}
              style={{ width: `${Math.min(100, Math.max(0, prog.percent))}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
            <span className={`inline-flex items-center gap-1.5 font-semibold ${style.textClass}`}>
              <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{style.label}</span>
            </span>
            <span className="font-mono tabular-nums text-slate-600">
              {isLimit
                ? prog.excess > 0
                  ? `${t.overLimit}: +${prog.excess} ${meta.unit}`
                  : `${t.remainingAllowance}: ${prog.remaining} ${meta.unit}`
                : prog.remaining > 0
                ? `${t.remaining}: ${prog.remaining} ${meta.unit}`
                : `${t.excessMet}${prog.excess > 0 ? ` (+${prog.excess} ${meta.unit})` : ''}`}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Compute max calorie value across the 7 days for trend scaling
  const maxTrendCalories = Math.max(
    summary.progress.calories.target * 1.15,
    ...weeklySummaries.map((d) => d.summary.totals.calories)
  );

  return (
    <section id="dashboard-section" className="space-y-6">
      {/* Daily Summary KPI Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">
              {t.dashboardTitle}
            </h2>
            <p className="text-xs text-slate-500 tabular-nums mt-1">
              {selectedDate}
              {summary.isSampleDemo && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-amber-700 font-medium">{t.sampleDataLabel}</span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-emerald-800 tabular-nums">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {summary.sufficientCount} {t.statusSufficient}
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-800 tabular-nums">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              {summary.needsImprovementCount} {t.statusNeedsImprovement}
            </span>
            <span className="inline-flex items-center gap-1.5 text-red-700 tabular-nums">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              {summary.belowTargetCount} {t.statusBelowTarget}
            </span>
          </div>
        </div>

        {/* Calorie + Macro Circular Progress Cards */}
        <div className="pt-5">
          <h3 className="text-sm font-bold text-slate-700 mb-3.5">{t.calorieProgressTitle}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {macroKeys.map((k) => renderProgressCard(k, true))}
          </div>
        </div>

        {/* Minerals */}
        <div className="pt-7">
          <h3 className="text-sm font-bold text-slate-700 mb-3.5">{t.mineralCardsTitle}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mineralKeys.map((k) => renderProgressCard(k, true))}
          </div>
        </div>

        {/* Vitamins */}
        <div className="pt-7">
          <h3 className="text-sm font-bold text-slate-700 mb-3.5">{t.vitaminCardsTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vitaminKeys.map((k) => renderProgressCard(k, false))}
          </div>
        </div>
      </div>

      {/* Charts Row: Target vs Actual Comparison + 7-Day Weekly Nutrition Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Target vs Actual Comparison Bar Chart */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            {t.comparisonChartTitle}
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            {language === 'te'
              ? '100% గీత మీ వ్యక్తిగత ICMR-NIN లక్ష్యాన్ని సూచిస్తుంది.'
              : 'Dashed 100% line marks your personalized ICMR-NIN daily target.'}
          </p>

          <div className="space-y-3 relative">
            {chartKeys.map((key) => {
              const prog = summary.progress[key];
              const meta = NUTRIENT_METADATA[key];
              const style = getStatusStyles(prog, t);
              const cappedWidth = Math.min(120, Math.max(2, prog.percent));

              return (
                <div key={key} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <div className="col-span-4 font-medium text-slate-700 truncate">
                    {language === 'te' ? meta.labelTe : meta.labelEn}
                  </div>
                  <div className="col-span-6 relative h-5 bg-slate-100 rounded-md overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 border-l border-dashed border-slate-400 z-10"
                      style={{ left: '83.33%' }}
                      title="100% Target"
                    />
                    <div
                      className={`h-full rounded-md transition-all duration-300 ${style.barBg}`}
                      style={{ width: `${(cappedWidth / 120) * 100}%` }}
                    />
                  </div>
                  <div className="col-span-2 text-right font-mono tabular-nums font-semibold text-slate-800">
                    {prog.percent}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Weekly Calorie & Protein Trend */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 className="text-base font-bold text-slate-900">{t.weeklyTrendTitle}</h3>
              <span className="text-xs text-amber-700 font-medium">
                {t.sampleBaselineBadge}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              {language === 'te'
                ? 'ఏదైనా రోజును క్లిక్ చేసి ఆ రోజు ఆహారాన్ని చూడండి.'
                : 'Click any day bar to inspect or edit that day’s intake.'}
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-52 pt-4 pb-2 border-b border-slate-100">
            {weeklySummaries.map((item) => {
              const cal = item.summary.totals.calories;
              const targetCal = item.summary.progress.calories.target;
              const heightPct = Math.min(100, Math.round((cal / maxTrendCalories) * 100));
              const isSelected = item.date === selectedDate;
              const shortDay = new Date(`${item.date}T12:00:00`).toLocaleDateString(
                language === 'te' ? 'te-IN' : 'en-IN',
                { weekday: 'short' }
              );
              const calRatio = cal / Math.max(1, targetCal);
              const barColor =
                calRatio >= 0.85
                  ? 'bg-emerald-600'
                  : calRatio >= 0.55
                  ? 'bg-amber-500'
                  : 'bg-red-500';

              return (
                <button
                  key={item.date}
                  type="button"
                  onClick={() => onSelectDate(item.date)}
                  className={`flex flex-col items-center justify-end h-full rounded-lg p-1 transition-colors cursor-pointer ${
                    isSelected ? 'bg-emerald-50 ring-1 ring-emerald-500' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-700 mb-1">
                    {cal}
                  </span>
                  <div className="w-full max-w-[32px] flex-1 flex items-end justify-center">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${barColor}`}
                      style={{ height: `${Math.max(6, heightPct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-600 mt-1.5 whitespace-nowrap">
                    {shortDay}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 text-xs text-slate-600 tabular-nums">
            <span>
              {language === 'te' ? 'ప్రోటీన్ సగటు:' : '7-Day Avg Protein:'}{' '}
              <strong className="font-mono text-slate-900">
                {Math.round(
                  (weeklySummaries.reduce((acc, d) => acc + d.summary.totals.protein, 0) /
                    Math.max(1, weeklySummaries.length)) *
                    10
                ) / 10}
                g
              </strong>
            </span>
            <span>
              {language === 'te' ? 'కేలరీల సగటు:' : '7-Day Avg Calories:'}{' '}
              <strong className="font-mono text-slate-900">
                {Math.round(
                  weeklySummaries.reduce((acc, d) => acc + d.summary.totals.calories, 0) /
                    Math.max(1, weeklySummaries.length)
                )}{' '}
                kcal
              </strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
