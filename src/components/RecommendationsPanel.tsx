import React from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { Translations } from '../data/translations';
import {
  FoodItem,
  FoodLogEntry,
  FoodRecommendation,
  Language,
  MealCategory,
} from '../types/nutrition';
import { calculateNutrientsForGrams } from '../utils/nutritionCalculator';
import { FoodThumbnail } from './FoodThumbnail';

interface RecommendationsPanelProps {
  recommendations: FoodRecommendation[];
  selectedDate: string;
  language: Language;
  t: Translations;
  onQuickAdd: (entry: Omit<FoodLogEntry, 'id' | 'addedAt'>) => void;
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({
  recommendations,
  selectedDate,
  language,
  t,
  onQuickAdd,
}) => {
  const handleQuickAddFood = (food: FoodItem) => {
    const defaultSrv = food.servings[0];
    const gramsTotal = Math.round(defaultSrv.gramsPerUnit * defaultSrv.defaultQuantity);
    const meal: MealCategory =
      food.category === 'fruits' || food.category === 'nuts'
        ? 'evening-snacks'
        : 'dinner';

    onQuickAdd({
      date: selectedDate,
      meal,
      foodId: food.id,
      foodNameEn: food.nameEn,
      foodNameTe: food.nameTe,
      unit: defaultSrv.unit,
      quantity: defaultSrv.defaultQuantity,
      gramsTotal,
      nutrients: calculateNutrientsForGrams(food.per100g, gramsTotal),
      source: 'database',
      imageUrl: food.imageUrl,
      isVegetarian: food.isVegetarian,
    });
  };

  return (
    <section id="recommendations-section" className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
      <div className="pb-5 border-b border-slate-100">
        <h2 className="text-xl md:text-2xl font-bold text-slate-900">
          {t.recommendationsTitle}
        </h2>
        <p className="text-sm text-slate-600 mt-1">{t.recommendationsSubtitle}</p>
      </div>

      {recommendations.length === 0 ? (
        <div className="py-10 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto mb-2.5" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900">{t.allTargetsMetTitle}</h3>
          <p className="text-sm text-slate-600 mt-1 max-w-lg mx-auto">
            {t.allTargetsMetDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-6">
          {recommendations.map((rec) => (
            <div
              key={rec.nutrientKey}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-amber-800">
                    {language === 'te' ? 'తక్కువగా ఉన్న పోషకం' : 'Nutritional Gap'} ·{' '}
                    <span className="font-mono tabular-nums">
                      -{rec.deficitAmount} {rec.unit}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {language === 'te' ? rec.nutrientLabelTe : rec.nutrientLabelEn}
                  </h3>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'te' ? rec.reasonTe : rec.reasonEn}
              </p>

              <div className="space-y-2.5">
                {rec.foods.map((food) => {
                  const defaultSrv = food.servings[0];
                  const grams = defaultSrv.gramsPerUnit * defaultSrv.defaultQuantity;
                  const nutrientGain = Math.round(((food.per100g[rec.nutrientKey] * grams) / 100) * 10) / 10;

                  return (
                    <div
                      key={food.id}
                      className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FoodThumbnail
                          imageUrl={food.imageUrl}
                          name={language === 'te' ? food.nameTe : food.nameEn}
                          category={food.category}
                          isVegetarian={food.isVegetarian}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {language === 'te' ? food.nameTe : food.nameEn}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums truncate">
                            {defaultSrv.defaultQuantity}{' '}
                            {language === 'te' ? defaultSrv.labelTe : defaultSrv.labelEn} ·{' '}
                            <span className="text-emerald-800 font-semibold">
                              +{nutrientGain} {rec.unit}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {t.whyBeneficial}{' '}
                            {language === 'te' ? food.benefitTe : food.benefitEn}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleQuickAddFood(food)}
                        className="h-9 px-3 inline-flex items-center gap-1 rounded-lg bg-[#1B4D36] hover:bg-[#133827] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.quickAdd}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
