import React, { useMemo, useState } from 'react';
import { Search, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { INDIAN_FOODS, getFoodById } from '../data/indianFoods';
import { Translations } from '../data/translations';
import {
  DietaryPreference,
  FoodItem,
  FoodLogEntry,
  Language,
  MealCategory,
  ServingUnit,
} from '../types/nutrition';
import { calculateNutrientsForGrams, scaleNutrients } from '../utils/nutritionCalculator';
import { FoodThumbnail } from './FoodThumbnail';

interface FoodEntryPanelProps {
  entries: FoodLogEntry[];
  selectedDate: string;
  dietaryPreference: DietaryPreference;
  language: Language;
  t: Translations;
  onAddEntry: (entry: Omit<FoodLogEntry, 'id' | 'addedAt'>) => void;
  onUpdateEntry: (id: string, updates: Partial<FoodLogEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onOpenScanner: () => void;
}

const MEAL_ORDER: MealCategory[] = [
  'breakfast',
  'morning-snacks',
  'lunch',
  'evening-snacks',
  'dinner',
];

export const FoodEntryPanel: React.FC<FoodEntryPanelProps> = ({
  entries,
  selectedDate,
  dietaryPreference,
  language,
  t,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onOpenScanner,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg'>(
    dietaryPreference === 'vegetarian' ? 'veg' : 'all'
  );
  const [selectedFood, setSelectedFood] = useState<FoodItem>(INDIAN_FOODS[0]);
  const [meal, setMeal] = useState<MealCategory>('breakfast');
  const [unit, setUnit] = useState<ServingUnit>(INDIAN_FOODS[0].servings[0].unit);
  const [quantity, setQuantity] = useState<number>(INDIAN_FOODS[0].servings[0].defaultQuantity);

  // Edit mode state
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(1);
  const [editMeal, setEditMeal] = useState<MealCategory>('breakfast');

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INDIAN_FOODS.filter((food) => {
      if (vegFilter === 'veg' && !food.isVegetarian) return false;
      if (!q) return true;
      return (
        food.nameEn.toLowerCase().includes(q) ||
        food.nameTe.toLowerCase().includes(q) ||
        food.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, vegFilter]);

  const activeServing = useMemo(() => {
    return (
      selectedFood.servings.find((s) => s.unit === unit) ??
      selectedFood.servings[0]
    );
  }, [selectedFood, unit]);

  const totalGrams = Math.round(activeServing.gramsPerUnit * Math.max(0.1, quantity));
  const previewNutrients = useMemo(
    () => calculateNutrientsForGrams(selectedFood.per100g, totalGrams),
    [selectedFood, totalGrams]
  );

  const handleSelectFood = (food: FoodItem) => {
    setSelectedFood(food);
    const defaultServing = food.servings[0];
    setUnit(defaultServing.unit);
    setQuantity(defaultServing.defaultQuantity);
  };

  const handleUnitChange = (nextUnit: ServingUnit) => {
    setUnit(nextUnit);
    const matched = selectedFood.servings.find((s) => s.unit === nextUnit);
    if (matched) {
      setQuantity(matched.defaultQuantity);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    onAddEntry({
      date: selectedDate,
      meal,
      foodId: selectedFood.id,
      foodNameEn: selectedFood.nameEn,
      foodNameTe: selectedFood.nameTe,
      unit: activeServing.unit,
      quantity,
      gramsTotal: totalGrams,
      nutrients: previewNutrients,
      source: 'database',
      imageUrl: selectedFood.imageUrl,
      isVegetarian: selectedFood.isVegetarian,
    });
  };

  const startEdit = (entry: FoodLogEntry) => {
    setEditingEntryId(entry.id);
    setEditQty(entry.quantity);
    setEditMeal(entry.meal);
  };

  const saveEdit = (entry: FoodLogEntry) => {
    const safeQty = Math.max(0.25, editQty);
    const dbFood = getFoodById(entry.foodId);
    let nextGrams = entry.gramsTotal;
    let nextNutrients = entry.nutrients;

    if (dbFood) {
      const srv = dbFood.servings.find((s) => s.unit === entry.unit) ?? dbFood.servings[0];
      nextGrams = Math.round(srv.gramsPerUnit * safeQty);
      nextNutrients = calculateNutrientsForGrams(dbFood.per100g, nextGrams);
    } else if (entry.quantity > 0) {
      const ratio = safeQty / entry.quantity;
      nextGrams = Math.round(entry.gramsTotal * ratio);
      nextNutrients = scaleNutrients(entry.nutrients, ratio);
    }

    onUpdateEntry(entry.id, {
      quantity: safeQty,
      meal: editMeal,
      gramsTotal: nextGrams,
      nutrients: nextNutrients,
      source: entry.source === 'sample-demo' ? 'database' : entry.source,
    });
    setEditingEntryId(null);
  };

  const groupedByMeal = useMemo(() => {
    const map: Record<MealCategory, FoodLogEntry[]> = {
      breakfast: [],
      'morning-snacks': [],
      lunch: [],
      'evening-snacks': [],
      dinner: [],
    };
    entries.forEach((item) => {
      map[item.meal].push(item);
    });
    return map;
  }, [entries]);

  return (
    <section id="food-entry-section" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Indian Food Search + Picker */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t.foodEntryTitle}</h2>
              <p className="text-sm text-slate-600 mt-0.5">{t.foodEntrySubtitle}</p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => setVegFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  vegFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.allFoods}
              </button>
              <button
                type="button"
                onClick={() => setVegFilter('veg')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  vegFilter === 'veg'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.vegOnly}
              </button>
            </div>
          </div>

          <div className="relative mb-4">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchFoodPlaceholder}
              aria-label={t.searchFoodPlaceholder}
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-slate-50/50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredFoods.map((food) => {
              const isSelected = food.id === selectedFood.id;
              const defaultSrv = food.servings[0];
              const sampleGrams = defaultSrv.gramsPerUnit * defaultSrv.defaultQuantity;
              const sampleCal = Math.round((food.per100g.calories * sampleGrams) / 100);
              const sampleProt = Math.round(((food.per100g.protein * sampleGrams) / 100) * 10) / 10;

              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => handleSelectFood(food)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-600'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <FoodThumbnail
                    imageUrl={food.imageUrl}
                    name={language === 'te' ? food.nameTe : food.nameEn}
                    category={food.category}
                    isVegetarian={food.isVegetarian}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {language === 'te' ? food.nameTe : food.nameEn}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums mt-0.5 truncate">
                      {sampleCal} kcal · {sampleProt}g P ·{' '}
                      {food.isVegetarian ? t.vegetarian : t.nonVegetarian}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Food Portion & Add Form */}
        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-start gap-4 pb-4 border-b border-slate-100">
            <FoodThumbnail
              imageUrl={selectedFood.imageUrl}
              name={language === 'te' ? selectedFood.nameTe : selectedFood.nameEn}
              category={selectedFood.category}
              isVegetarian={selectedFood.isVegetarian}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-emerald-700">
                {selectedFood.isVegetarian ? t.vegetarian : t.nonVegetarian} · {selectedFood.category}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                {language === 'te' ? selectedFood.nameTe : selectedFood.nameEn}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {language === 'te' ? selectedFood.benefitTe : selectedFood.benefitEn}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="entry-meal">
                {t.mealLabel}
              </label>
              <select
                id="entry-meal"
                value={meal}
                onChange={(e) => setMeal(e.target.value as MealCategory)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {MEAL_ORDER.map((m) => (
                  <option key={m} value={m}>
                    {t.meals[m]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="entry-unit">
                  {t.servingUnitLabel}
                </label>
                <select
                  id="entry-unit"
                  value={activeServing.unit}
                  onChange={(e) => handleUnitChange(e.target.value as ServingUnit)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {selectedFood.servings.map((s) => (
                    <option key={s.unit} value={s.unit}>
                      {language === 'te' ? s.labelTe : s.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="entry-qty">
                  {t.quantityLabel}
                </label>
                <input
                  id="entry-qty"
                  type="number"
                  min={0.25}
                  max={1000}
                  step={activeServing.step}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(0.25, Number(e.target.value) || 0.25))}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                <span>{t.estimatedWeight}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {totalGrams} g
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center pt-2 border-t border-slate-200/70">
                <div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                    {previewNutrients.calories}
                  </div>
                  <div className="text-[11px] text-slate-500">kcal</div>
                </div>
                <div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                    {previewNutrients.protein}g
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'te' ? 'ప్రోటీన్' : 'Protein'}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                    {previewNutrients.iron}mg
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'te' ? 'ఐరన్' : 'Iron'}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                    {previewNutrients.calcium}mg
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'te' ? 'కాల్షియం' : 'Calcium'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4D36] hover:bg-[#133827] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addFoodBtn}</span>
          </button>
        </form>
      </div>

      {/* Selected Day Food Log Grouped by Meal */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{t.todaysLogTitle}</h3>
            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
              {selectedDate} · {entries.length} {language === 'te' ? 'ఆహార అంశాలు' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenScanner}
            className="px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.scannerTitle}
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="py-12 text-center">
            <h4 className="text-base font-semibold text-slate-800">{t.emptyLogTitle}</h4>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{t.emptyLogDesc}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 mt-2">
            {MEAL_ORDER.map((mealKey) => {
              const mealItems = groupedByMeal[mealKey];
              if (mealItems.length === 0) return null;
              const mealCalories = mealItems.reduce((s, x) => s + x.nutrients.calories, 0);

              return (
                <div key={mealKey} className="py-4 first:pt-2 last:pb-0">
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-sm font-bold text-slate-800">{t.meals[mealKey]}</h4>
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-500">
                      {mealCalories} kcal
                    </span>
                  </div>
                  <div className="space-y-2">
                    {mealItems.map((entry) => {
                      const isEditing = editingEntryId === entry.id;
                      return (
                        <div
                          key={entry.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FoodThumbnail
                              imageUrl={entry.imageUrl}
                              name={language === 'te' ? entry.foodNameTe : entry.foodNameEn}
                              isVegetarian={entry.isVegetarian}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-900 truncate">
                                {language === 'te' ? entry.foodNameTe : entry.foodNameEn}
                              </div>
                              <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                                {entry.quantity} {entry.unit} ({entry.gramsTotal}g)
                                <span aria-hidden="true"> · </span>
                                {entry.nutrients.calories} kcal
                                <span aria-hidden="true"> · </span>
                                {entry.nutrients.protein}g P
                                {entry.source === 'sample-demo' && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="text-amber-700 font-medium">{t.sampleDataLabel}</span>
                                  </>
                                )}
                                {entry.source === 'ai-scanner' && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="text-emerald-700 font-medium">AI Scanner</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <select
                                value={editMeal}
                                onChange={(e) => setEditMeal(e.target.value as MealCategory)}
                                aria-label={t.mealLabel}
                                className="h-9 px-2.5 text-xs rounded-lg border border-slate-300 bg-white"
                              >
                                {MEAL_ORDER.map((m) => (
                                  <option key={m} value={m}>
                                    {t.meals[m]}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="number"
                                min={0.25}
                                step={0.25}
                                value={editQty}
                                aria-label={t.quantityLabel}
                                onChange={(e) => setEditQty(Number(e.target.value) || 0.25)}
                                className="w-20 h-9 px-2.5 text-xs font-mono tabular-nums rounded-lg border border-slate-300 bg-white"
                              />
                              <button
                                type="button"
                                onClick={() => saveEdit(entry)}
                                className="h-9 px-3 inline-flex items-center gap-1 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                {t.updateFoodBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingEntryId(null)}
                                className="h-9 px-2.5 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                                {t.cancelEdit}
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              <button
                                type="button"
                                onClick={() => startEdit(entry)}
                                aria-label={`${t.edit} ${entry.foodNameEn}`}
                                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.edit}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteEntry(entry.id)}
                                aria-label={`${t.remove} ${entry.foodNameEn}`}
                                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.remove}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
