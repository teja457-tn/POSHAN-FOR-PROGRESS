export type Language = 'en' | 'te';

export type Gender = 'female' | 'male';

export type ActivityLevel = 'sedentary' | 'moderate' | 'heavy';

export type DietaryPreference = 'vegetarian' | 'non-vegetarian';

export type AgeCategoryKey =
  | 'children'
  | 'pre-teenagers'
  | 'teenagers'
  | 'young-adults'
  | 'adults'
  | 'older-adults';

export type MealCategory =
  | 'breakfast'
  | 'morning-snacks'
  | 'lunch'
  | 'evening-snacks'
  | 'dinner';

export type ServingUnit = 'grams' | 'cups' | 'pieces';

export type NutrientKey =
  | 'calories'
  | 'protein'
  | 'carbs'
  | 'fat'
  | 'fiber'
  | 'addedSugar'
  | 'iron'
  | 'calcium'
  | 'vitaminA'
  | 'vitaminB12'
  | 'vitaminC'
  | 'vitaminD'
  | 'vitaminE';

export type RequirementKind = 'estimated' | 'recommended' | 'limit';

export type NutrientStatus = 'sufficient' | 'needs-improvement' | 'below-target';

export type SugarStatus = 'within-limit' | 'near-limit' | 'exceeded-limit';

export interface UserProfile {
  name: string;
  age: number; // 4–60
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  dietaryPreference: DietaryPreference;
}

export interface NutrientValues {
  calories: number; // kcal
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
  addedSugar: number; // g (treated as upper limit)
  iron: number; // mg
  calcium: number; // mg
  vitaminA: number; // mcg RAE
  vitaminB12: number; // mcg
  vitaminC: number; // mg
  vitaminD: number; // IU
  vitaminE: number; // mg
}

export interface NutrientMetadata {
  key: NutrientKey;
  labelEn: string;
  labelTe: string;
  unit: string;
  kind: RequirementKind;
  explanationEn: string;
  explanationTe: string;
}

export interface PersonalizedRequirements {
  ageCategory: AgeCategoryKey;
  ageCategoryLabelEn: string;
  ageCategoryLabelTe: string;
  ageRangeLabel: string;
  referenceSource: string;
  targets: NutrientValues;
}

export interface ServingOption {
  unit: ServingUnit;
  labelEn: string;
  labelTe: string;
  gramsPerUnit: number;
  defaultQuantity: number;
  step: number;
}

export type FoodCategory =
  | 'grains'
  | 'pulses'
  | 'dairy'
  | 'vegetables'
  | 'fruits'
  | 'protein'
  | 'nuts'
  | 'traditional'
  | 'snacks';

export interface FoodItem {
  id: string;
  nameEn: string;
  nameTe: string;
  category: FoodCategory;
  isVegetarian: boolean;
  imageUrl?: string;
  accentColor: string;
  per100g: NutrientValues;
  servings: ServingOption[];
  benefitEn: string;
  benefitTe: string;
  richIn: NutrientKey[];
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  meal: MealCategory;
  foodId: string;
  foodNameEn: string;
  foodNameTe: string;
  unit: ServingUnit;
  quantity: number;
  gramsTotal: number;
  nutrients: NutrientValues;
  source: 'database' | 'ai-scanner' | 'sample-demo';
  imageUrl?: string;
  isVegetarian: boolean;
  addedAt: string;
}

export interface NutrientProgress {
  key: NutrientKey;
  actual: number;
  target: number;
  remaining: number; // Clamped at 0 when target met (never negative deficit)
  excess: number; // > 0 when actual > target
  percent: number;
  kind: RequirementKind;
  status: NutrientStatus;
  sugarStatus?: SugarStatus;
}

export interface DailyNutritionSummary {
  date: string;
  isSampleDemo: boolean;
  totals: NutrientValues;
  progress: Record<NutrientKey, NutrientProgress>;
  overallScorePercent: number;
  sufficientCount: number;
  needsImprovementCount: number;
  belowTargetCount: number;
}

export interface FoodRecommendation {
  nutrientKey: NutrientKey;
  nutrientLabelEn: string;
  nutrientLabelTe: string;
  deficitAmount: number;
  unit: string;
  foods: FoodItem[];
  reasonEn: string;
  reasonTe: string;
}

export type HealthContext = 'none' | 'heart' | 'nutrition' | 'pcos';

export interface ScannedFoodResult {
  foodName: string;
  foodNameTe: string;
  estimatedGrams: number;
  servingLabel: string;
  isVegetarian: boolean;
  category: FoodCategory;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  addedSugar: number;
  iron: number;
  calcium: number;
  vitaminA: number;
  vitaminB12: number;
  vitaminC: number;
  vitaminD: number;
  vitaminE: number;
  confidenceNote: string;
  nutritionSummaryEn: string;
  nutritionSummaryTe: string;
  healthContextNoteEn?: string;
  healthContextNoteTe?: string;
  previewImageUrl?: string;
  isDemoScan?: boolean;
}
