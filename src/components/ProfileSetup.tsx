import React from 'react';
import { UserCheck, Scale, Activity } from 'lucide-react';
import { NUTRIENT_METADATA } from '../data/icmrGuidelines';
import { Translations } from '../data/translations';
import {
  ActivityLevel,
  DietaryPreference,
  Gender,
  Language,
  NutrientKey,
  PersonalizedRequirements,
  UserProfile,
} from '../types/nutrition';
import { SAMPLE_PROFILES } from '../utils/sampleWeekData';

interface ProfileSetupProps {
  profile: UserProfile;
  requirements: PersonalizedRequirements;
  language: Language;
  t: Translations;
  onChangeProfile: (next: UserProfile) => void;
}

const AGE_BRACKETS = [
  { key: 'children', range: '4–8', labelEn: 'Children', labelTe: 'పిల్లలు' },
  { key: 'pre-teenagers', range: '9–13', labelEn: 'Pre-Teenagers', labelTe: 'ప్రీ-టీనేజర్లు' },
  { key: 'teenagers', range: '14–18', labelEn: 'Teenagers', labelTe: 'టీనేజర్లు' },
  { key: 'young-adults', range: '19–30', labelEn: 'Young Adults', labelTe: 'యువకులు' },
  { key: 'adults', range: '31–50', labelEn: 'Adults', labelTe: 'పెద్దలు' },
  { key: 'older-adults', range: '51–60', labelEn: 'Older Adults', labelTe: 'సీనియర్ పెద్దలు' },
] as const;

const REQUIREMENT_ORDER: NutrientKey[] = [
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

export const ProfileSetup: React.FC<ProfileSetupProps> = ({
  profile,
  requirements,
  language,
  t,
  onChangeProfile,
}) => {
  const updateField = <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => {
    onChangeProfile({ ...profile, [field]: value });
  };

  const bmi =
    profile.heightCm > 0
      ? Math.round((profile.weightKg / Math.pow(profile.heightCm / 100, 2)) * 10) / 10
      : 0;

  return (
    <section id="profile-section" className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              {t.profileTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">{t.profileSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">
              {t.quickPresetLabel}
            </span>
            {SAMPLE_PROFILES.map((preset) => {
              const active =
                preset.age === profile.age &&
                preset.gender === profile.gender &&
                preset.name === profile.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onChangeProfile(preset)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B4D36] text-white border-[#1B4D36]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="profile-name">
              {t.nameLabel}
            </label>
            <input
              id="profile-name"
              type="text"
              value={profile.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="profile-age">
              {t.ageLabel}
            </label>
            <div className="flex items-center gap-3">
              <input
                id="profile-age"
                type="number"
                min={4}
                max={60}
                value={profile.age}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    updateField('age', Math.min(60, Math.max(4, val)));
                  }
                }}
                className="w-24 h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <input
                type="range"
                min={4}
                max={60}
                value={profile.age}
                aria-label={t.ageLabel}
                onChange={(e) => updateField('age', Number(e.target.value))}
                className="flex-1 accent-emerald-700 cursor-pointer"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.genderLabel}
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg h-11">
              {(['female', 'male'] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateField('gender', g)}
                  className={`text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    profile.gender === g
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g === 'female' ? t.female : t.male}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.dietLabel}
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg h-11">
              {(['vegetarian', 'non-vegetarian'] as DietaryPreference[]).map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => updateField('dietaryPreference', pref)}
                  className={`text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    profile.dietaryPreference === pref
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {pref === 'vegetarian' ? t.vegetarian : t.nonVegetarian}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="profile-height">
              {t.heightLabel}
            </label>
            <input
              id="profile-height"
              type="number"
              min={85}
              max={215}
              value={profile.heightCm}
              onChange={(e) => updateField('heightCm', Math.max(80, Number(e.target.value) || 100))}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="profile-weight">
              {t.weightLabel}
            </label>
            <input
              id="profile-weight"
              type="number"
              min={12}
              max={160}
              value={profile.weightKg}
              onChange={(e) => updateField('weightKg', Math.max(12, Number(e.target.value) || 20))}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="sm:col-span-2">
            <span className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.activityLabel}
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg h-11">
              {(['sedentary', 'moderate', 'heavy'] as ActivityLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => updateField('activityLevel', level)}
                  className={`text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    profile.activityLevel === level
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level === 'sedentary'
                    ? t.sedentary
                    : level === 'moderate'
                    ? t.moderate
                    : t.heavy}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Age Category Classification Strip */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <UserCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>
                {t.ageCategoryLabel}:{' '}
                <strong className="text-emerald-800">
                  {language === 'te'
                    ? requirements.ageCategoryLabelTe
                    : requirements.ageCategoryLabelEn}
                </strong>{' '}
                <span className="text-slate-500 font-normal tabular-nums">
                  ({requirements.ageRangeLabel})
                </span>
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                BMI {bmi}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                {requirements.referenceSource}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {AGE_BRACKETS.map((bracket) => {
              const isCurrent = bracket.key === requirements.ageCategory;
              return (
                <div
                  key={bracket.key}
                  className={`rounded-xl px-3.5 py-2.5 border transition-colors ${
                    isCurrent
                      ? 'bg-emerald-50/80 border-emerald-600 text-emerald-950'
                      : 'bg-slate-50 border-slate-200/80 text-slate-600'
                  }`}
                >
                  <div className="text-xs font-mono tabular-nums font-semibold">
                    {bracket.range} {t.ageUnit}
                  </div>
                  <div className="text-sm font-semibold mt-0.5 truncate">
                    {language === 'te' ? bracket.labelTe : bracket.labelEn}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Personalized Daily Nutrition Requirements Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 pb-5 border-b border-slate-100">
          <div>
            <h3 className="text-lg md:text-xl font-bold text-slate-900">
              {t.requirementsTitle}
            </h3>
            <p className="text-sm text-slate-600 mt-1">{t.requirementsSubtitle}</p>
          </div>
          <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {t.sugarLimitNote}
          </p>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">{language === 'te' ? 'పోషకం' : 'Nutrient'}</th>
                <th className="py-3 px-4">{language === 'te' ? 'వర్గీకరణ' : 'Guidance Type'}</th>
                <th className="py-3 px-4 text-right">{language === 'te' ? 'రోజువారీ విలువ' : 'Daily Reference'}</th>
                <th className="py-3 pl-4 hidden md:table-cell">{language === 'te' ? 'సరళ వివరణ' : 'Why It Matters'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {REQUIREMENT_ORDER.map((key) => {
                const meta = NUTRIENT_METADATA[key];
                const val = requirements.targets[key];
                const kindLabel =
                  meta.kind === 'estimated'
                    ? t.badgeEstimated
                    : meta.kind === 'limit'
                    ? t.badgeLimit
                    : t.badgeRecommended;
                const kindColor =
                  meta.kind === 'limit'
                    ? 'text-amber-800'
                    : meta.kind === 'estimated'
                    ? 'text-sky-800'
                    : 'text-emerald-800';
                return (
                  <tr key={key} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                      {language === 'te' ? meta.labelTe : meta.labelEn}
                    </td>
                    <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${kindColor}`}>
                      {kindLabel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {meta.kind === 'limit' ? `<= ${val}` : val} {meta.unit}
                    </td>
                    <td className="py-3 pl-4 text-xs text-slate-600 hidden md:table-cell">
                      {language === 'te' ? meta.explanationTe : meta.explanationEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
