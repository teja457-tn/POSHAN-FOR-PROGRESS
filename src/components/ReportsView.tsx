import React, { useState } from 'react';
import { Download, Printer, Calendar } from 'lucide-react';
import { NUTRIENT_METADATA } from '../data/icmrGuidelines';
import { Translations } from '../data/translations';
import {
  DailyNutritionSummary,
  FoodLogEntry,
  Language,
  NutrientKey,
  PersonalizedRequirements,
  UserProfile,
} from '../types/nutrition';

interface ReportsViewProps {
  profile: UserProfile;
  requirements: PersonalizedRequirements;
  todaySummary: DailyNutritionSummary;
  weeklySummaries: Array<{ date: string; summary: DailyNutritionSummary; isSample: boolean }>;
  allEntries: FoodLogEntry[];
  selectedDate: string;
  language: Language;
  t: Translations;
  onSelectDate: (date: string) => void;
}

const REPORT_NUTRIENTS: NutrientKey[] = [
  'calories',
  'protein',
  'carbs',
  'fat',
  'fiber',
  'addedSugar',
  'iron',
  'calcium',
  'vitaminA',
  'vitaminB12',
  'vitaminC',
  'vitaminD',
  'vitaminE',
];

export const ReportsView: React.FC<ReportsViewProps> = ({
  profile,
  requirements,
  todaySummary,
  weeklySummaries,
  allEntries,
  selectedDate,
  language,
  t,
  onSelectDate,
}) => {
  const [activeTab, setActiveTab] = useState<'today' | 'weekly' | 'history'>('today');

  const healthyDaysCount = weeklySummaries.filter(
    (d) => d.summary.overallScorePercent >= 75
  ).length;

  const selectedDayEntries = allEntries.filter((e) => e.date === selectedDate);

  const handleDownloadSummary = () => {
    const lines: string[] = [
      'POSHAN FOR PROGRESS — MY DAILY NUTRITION TRACKER REPORT',
      '======================================================',
      `Profile: ${profile.name} (${profile.age} yrs, ${profile.gender}, ${profile.dietaryPreference})`,
      `ICMR-NIN Life Stage: ${requirements.ageCategoryLabelEn} (${requirements.ageRangeLabel})`,
      `Selected Date: ${todaySummary.date}`,
      `Overall Core Nutrient Progress: ${todaySummary.overallScorePercent}%`,
      '',
      'DAILY NUTRIENT COMPARISON (ICMR-NIN REFERENCE)',
      '----------------------------------------------',
      ...REPORT_NUTRIENTS.map((k) => {
        const meta = NUTRIENT_METADATA[k];
        const p = todaySummary.progress[k];
        const statusStr =
          k === 'addedSugar'
            ? p.sugarStatus
            : p.status;
        return `${meta.labelEn.padEnd(28)} | Intake: ${String(p.actual).padStart(6)} ${meta.unit.padEnd(4)} | ${
          p.kind === 'limit' ? 'Limit' : 'Target'
        }: ${String(p.target).padStart(6)} ${meta.unit.padEnd(4)} | ${p.percent}% (${statusStr})`;
      }),
      '',
      '7-DAY WEEKLY TREND',
      '------------------',
      ...weeklySummaries.map(
        (d) =>
          `${d.date} | Calories: ${d.summary.totals.calories} kcal | Protein: ${d.summary.totals.protein} g | Iron: ${d.summary.totals.iron} mg | Calcium: ${d.summary.totals.calcium} mg | Score: ${d.summary.overallScorePercent}%${
            d.isSample ? ' [Sample Demo Baseline]' : ''
          }`
      ),
      '',
      'HEALTH GUIDELINE NOTE:',
      'This summary is for general nutrition education based on ICMR-NIN dietary values,',
      'not medical diagnosis or treatment. Consult a qualified doctor or dietitian for medical needs.',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poshan-nutrition-summary-${todaySummary.date}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="reports-section" className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">{t.reportsTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.reportsSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-[#1B4D36] hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadSummaryBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t.printReportBtn}</span>
          </button>
        </div>
      </div>

      {/* Healthy Eating Progress Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="text-xs font-medium text-slate-500">{t.healthyProgressLabel}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {healthyDaysCount} / {weeklySummaries.length}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="text-xs font-medium text-slate-500">
            {language === 'te' ? 'ఎంచుకున్న రోజు మొత్తం స్కోర్' : 'Selected Day Core Score'}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-800 mt-1">
            {todaySummary.overallScorePercent}%
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="text-xs font-medium text-slate-500">
            {language === 'te' ? 'సరిపోయినంత పోషకాలు' : 'Nutrients On Target Today'}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {todaySummary.sufficientCount} / 13
          </div>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit no-print">
        {[
          { id: 'today' as const, label: t.todayReportTab },
          { id: 'weekly' as const, label: t.weeklyReportTab },
          { id: 'history' as const, label: t.historyTab },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Today's Nutrient Intake Comparison Table */}
      {activeTab === 'today' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">{language === 'te' ? 'పోషకం' : 'Nutrient'}</th>
                <th className="py-3 px-4 text-right">{t.consumed}</th>
                <th className="py-3 px-4 text-right">{t.target}</th>
                <th className="py-3 px-4 text-right">{t.remaining}</th>
                <th className="py-3 pl-4 text-right">{language === 'te' ? 'స్థితి' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {REPORT_NUTRIENTS.map((k) => {
                const meta = NUTRIENT_METADATA[k];
                const prog = todaySummary.progress[k];
                const statusLabel =
                  k === 'addedSugar'
                    ? prog.sugarStatus === 'within-limit'
                      ? t.sugarWithinLimit
                      : prog.sugarStatus === 'near-limit'
                      ? t.sugarNearLimit
                      : t.sugarExceeded
                    : prog.status === 'sufficient'
                    ? t.statusSufficient
                    : prog.status === 'needs-improvement'
                    ? t.statusNeedsImprovement
                    : t.statusBelowTarget;

                const statusClass =
                  prog.status === 'sufficient'
                    ? 'text-emerald-800'
                    : prog.status === 'needs-improvement'
                    ? 'text-amber-800'
                    : 'text-red-700';

                return (
                  <tr key={k} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {language === 'te' ? meta.labelTe : meta.labelEn}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                      {prog.actual} {meta.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {prog.kind === 'limit' ? `<= ${prog.target}` : prog.target} {meta.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {prog.kind === 'limit'
                        ? prog.excess > 0
                          ? `+${prog.excess} ${meta.unit} (${t.overLimit})`
                          : `${prog.remaining} ${meta.unit}`
                        : prog.remaining > 0
                        ? `${prog.remaining} ${meta.unit}`
                        : `${t.excessMet}`}
                    </td>
                    <td className={`py-3 pl-4 text-right text-xs font-semibold ${statusClass}`}>
                      {statusLabel} ({prog.percent}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Weekly 7-Day Nutrition Report */}
      {activeTab === 'weekly' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">{language === 'te' ? 'తేదీ' : 'Date'}</th>
                <th className="py-3 px-3 text-right">{language === 'te' ? 'కేలరీలు' : 'Calories'}</th>
                <th className="py-3 px-3 text-right">{language === 'te' ? 'ప్రోటీన్' : 'Protein'}</th>
                <th className="py-3 px-3 text-right">{language === 'te' ? 'పీచు' : 'Fiber'}</th>
                <th className="py-3 px-3 text-right">{language === 'te' ? 'ఐరన్' : 'Iron'}</th>
                <th className="py-3 px-3 text-right">{language === 'te' ? 'కాల్షియం' : 'Calcium'}</th>
                <th className="py-3 pl-3 text-right">{language === 'te' ? 'స్కోర్' : 'Core Score'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {weeklySummaries.map((d) => {
                const isSelected = d.date === selectedDate;
                return (
                  <tr
                    key={d.date}
                    onClick={() => onSelectDate(d.date)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      <span className="font-mono tabular-nums">{d.date}</span>
                      {d.isSample && (
                        <span className="ml-2 text-xs text-amber-700 font-normal">
                          · {t.sampleDataLabel}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {d.summary.totals.calories} kcal
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {d.summary.totals.protein} g
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {d.summary.totals.fiber} g
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {d.summary.totals.iron} mg
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {d.summary.totals.calcium} mg
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums font-bold text-emerald-800">
                      {d.summary.overallScorePercent}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Daily Food History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {weeklySummaries.map((d) => (
              <button
                key={d.date}
                type="button"
                onClick={() => onSelectDate(d.date)}
                className={`h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                  d.date === selectedDate
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{d.date}</span>
              </button>
            ))}
          </div>

          {selectedDayEntries.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.emptyLogDesc}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">{t.mealLabel}</th>
                    <th className="py-2.5 px-4">{language === 'te' ? 'ఆహారం' : 'Food Item'}</th>
                    <th className="py-2.5 px-4 text-right">{t.quantityLabel}</th>
                    <th className="py-2.5 px-4 text-right">{language === 'te' ? 'కేలరీలు' : 'Calories'}</th>
                    <th className="py-2.5 pl-4 text-right">{language === 'te' ? 'ప్రోటీన్' : 'Protein'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {selectedDayEntries.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-4 text-xs font-medium text-slate-600">
                        {t.meals[item.meal]}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {language === 'te' ? item.foodNameTe : item.foodNameEn}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                        {item.quantity} {item.unit} ({item.gramsTotal}g)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {item.nutrients.calories} kcal
                      </td>
                      <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-900">
                        {item.nutrients.protein} g
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
