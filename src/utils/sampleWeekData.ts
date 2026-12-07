import { getFoodById } from '../data/indianFoods';
import { FoodLogEntry, MealCategory, ScannedFoodResult, ServingUnit, UserProfile } from '../types/nutrition';
import { calculateNutrientsForGrams } from './nutritionCalculator';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLast7Dates(referenceDate = new Date()): string[] {
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(referenceDate);
    dt.setDate(referenceDate.getDate() - i);
    dates.push(formatDateISO(dt));
  }
  return dates;
}

export const SAMPLE_PROFILES: UserProfile[] = [
  {
    name: 'Ananya (Child)',
    age: 7,
    gender: 'female',
    heightCm: 121,
    weightKg: 23,
    activityLevel: 'moderate',
    dietaryPreference: 'vegetarian',
  },
  {
    name: 'Kavya (Teenager)',
    age: 16,
    gender: 'female',
    heightCm: 158,
    weightKg: 50,
    activityLevel: 'moderate',
    dietaryPreference: 'non-vegetarian',
  },
  {
    name: 'Rohan (Young Adult)',
    age: 26,
    gender: 'male',
    heightCm: 173,
    weightKg: 68,
    activityLevel: 'moderate',
    dietaryPreference: 'non-vegetarian',
  },
  {
    name: 'Lakshmi (Adult)',
    age: 38,
    gender: 'female',
    heightCm: 157,
    weightKg: 59,
    activityLevel: 'moderate',
    dietaryPreference: 'vegetarian',
  },
  {
    name: 'Srinivas (Older Adult)',
    age: 56,
    gender: 'male',
    heightCm: 168,
    weightKg: 71,
    activityLevel: 'sedentary',
    dietaryPreference: 'vegetarian',
  },
];

function buildEntry(
  id: string,
  date: string,
  meal: MealCategory,
  foodId: string,
  unit: ServingUnit,
  quantity: number
): FoodLogEntry | null {
  const food = getFoodById(foodId);
  if (!food) return null;
  const serving = food.servings.find((s) => s.unit === unit) ?? food.servings[0];
  const gramsTotal = Math.round(serving.gramsPerUnit * quantity);
  return {
    id,
    date,
    meal,
    foodId: food.id,
    foodNameEn: food.nameEn,
    foodNameTe: food.nameTe,
    unit: serving.unit,
    quantity,
    gramsTotal,
    nutrients: calculateNutrientsForGrams(food.per100g, gramsTotal),
    source: 'sample-demo',
    imageUrl: food.imageUrl,
    isVegetarian: food.isVegetarian,
    addedAt: `${date}T09:00:00`,
  };
}

/**
 * Creates a realistic 7-day baseline Indian meal log (labeled clearly as Sample Demo Data
 * until the user adds, edits, or clears entries).
 */
export function buildSampleWeekEntries(
  dietaryPreference: 'vegetarian' | 'non-vegetarian'
): FoodLogEntry[] {
  const dates = getLast7Dates();
  const entries: FoodLogEntry[] = [];

  const dayPlans: Array<
    Array<{ meal: MealCategory; foodId: string; unit: ServingUnit; qty: number }>
  > = [
    // Day -6
    [
      { meal: 'breakfast', foodId: 'idli', unit: 'pieces', qty: 3 },
      { meal: 'breakfast', foodId: 'sambar', unit: 'cups', qty: 1 },
      { meal: 'morning-snacks', foodId: 'banana', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'steamed-rice', unit: 'cups', qty: 1.5 },
      { meal: 'lunch', foodId: 'toor-dal', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'spinach', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'sweet-chai', unit: 'cups', qty: 1 },
      { meal: 'dinner', foodId: 'chapati', unit: 'pieces', qty: 2 },
      { meal: 'dinner', foodId: 'curd', unit: 'cups', qty: 1 },
    ],
    // Day -5
    [
      { meal: 'breakfast', foodId: 'poha', unit: 'cups', qty: 1 },
      { meal: 'breakfast', foodId: 'milk', unit: 'cups', qty: 1 },
      { meal: 'morning-snacks', foodId: 'guava', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'steamed-rice', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'moong-dal', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'mixed-vegetables', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'sprouts', unit: 'cups', qty: 1 },
      { meal: 'dinner', foodId: 'chapati', unit: 'pieces', qty: 2 },
      { meal: 'dinner', foodId: dietaryPreference === 'non-vegetarian' ? 'chicken-curry' : 'paneer', unit: dietaryPreference === 'non-vegetarian' ? 'cups' : 'pieces', qty: 1 },
    ],
    // Day -4
    [
      { meal: 'breakfast', foodId: 'masala-dosa', unit: 'pieces', qty: 1 },
      { meal: 'breakfast', foodId: 'sambar', unit: 'cups', qty: 1 },
      { meal: 'morning-snacks', foodId: 'almonds', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'steamed-rice', unit: 'cups', qty: 1.5 },
      { meal: 'lunch', foodId: 'toor-dal', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'curd', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'apple', unit: 'pieces', qty: 1 },
      { meal: 'dinner', foodId: 'ragi-porridge', unit: 'cups', qty: 1 },
      { meal: 'dinner', foodId: 'mixed-vegetables', unit: 'cups', qty: 1 },
    ],
    // Day -3
    [
      { meal: 'breakfast', foodId: 'ragi-porridge', unit: 'cups', qty: 1 },
      { meal: 'breakfast', foodId: dietaryPreference === 'non-vegetarian' ? 'boiled-eggs' : 'sprouts', unit: dietaryPreference === 'non-vegetarian' ? 'pieces' : 'cups', qty: dietaryPreference === 'non-vegetarian' ? 2 : 1 },
      { meal: 'morning-snacks', foodId: 'orange', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'chapati', unit: 'pieces', qty: 2 },
      { meal: 'lunch', foodId: 'chickpeas', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'spinach', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'sesame-chikki', unit: 'pieces', qty: 1 },
      { meal: 'dinner', foodId: 'steamed-rice', unit: 'cups', qty: 1 },
      { meal: 'dinner', foodId: 'sambar', unit: 'cups', qty: 1 },
    ],
    // Day -2
    [
      { meal: 'breakfast', foodId: 'plain-dosa', unit: 'pieces', qty: 2 },
      { meal: 'breakfast', foodId: 'sambar', unit: 'cups', qty: 1 },
      { meal: 'morning-snacks', foodId: 'banana', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'steamed-rice', unit: 'cups', qty: 1.5 },
      { meal: 'lunch', foodId: dietaryPreference === 'non-vegetarian' ? 'fish-curry' : 'paneer', unit: dietaryPreference === 'non-vegetarian' ? 'cups' : 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'curd', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'sweet-chai', unit: 'cups', qty: 1 },
      { meal: 'dinner', foodId: 'chapati', unit: 'pieces', qty: 2 },
      { meal: 'dinner', foodId: 'moong-dal', unit: 'cups', qty: 1 },
    ],
    // Day -1 (Yesterday)
    [
      { meal: 'breakfast', foodId: 'idli', unit: 'pieces', qty: 3 },
      { meal: 'breakfast', foodId: 'milk', unit: 'cups', qty: 1 },
      { meal: 'morning-snacks', foodId: 'guava', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'steamed-rice', unit: 'cups', qty: 1.5 },
      { meal: 'lunch', foodId: 'toor-dal', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'spinach', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'almonds', unit: 'pieces', qty: 1 },
      { meal: 'dinner', foodId: 'chapati', unit: 'pieces', qty: 2 },
      { meal: 'dinner', foodId: 'curd', unit: 'cups', qty: 1 },
    ],
    // Today (partial day intake so user sees clear gaps & recommendations immediately!)
    [
      { meal: 'breakfast', foodId: 'idli', unit: 'pieces', qty: 3 },
      { meal: 'breakfast', foodId: 'sambar', unit: 'cups', qty: 1 },
      { meal: 'morning-snacks', foodId: 'banana', unit: 'pieces', qty: 1 },
      { meal: 'lunch', foodId: 'steamed-rice', unit: 'cups', qty: 1 },
      { meal: 'lunch', foodId: 'toor-dal', unit: 'cups', qty: 1 },
      { meal: 'evening-snacks', foodId: 'sweet-chai', unit: 'cups', qty: 1 },
    ],
  ];

  dates.forEach((date, dayIdx) => {
    const plan = dayPlans[dayIdx] ?? [];
    plan.forEach((item, itemIdx) => {
      const built = buildEntry(
        `sample-${date}-${itemIdx}`,
        date,
        item.meal,
        item.foodId,
        item.unit,
        item.qty
      );
      if (built) entries.push(built);
    });
  });

  return entries;
}

export const SAMPLE_DEMO_SCANS: ScannedFoodResult[] = [
  {
    foodName: 'Ragi (Finger Millet) Dosa',
    foodNameTe: 'రాగి దోస (ఫింగర్ మిల్లెట్)',
    estimatedGrams: 180,
    servingLabel: '2 Ragi Dosas (180g)',
    isVegetarian: true,
    category: 'grains',
    calories: 278,
    protein: 6.4,
    carbs: 48.6,
    fat: 6.1,
    fiber: 6.4,
    addedSugar: 0,
    iron: 4.1,
    calcium: 205,
    vitaminA: 12,
    vitaminB12: 0,
    vitaminC: 0,
    vitaminD: 0,
    vitaminE: 0.7,
    confidenceNote: 'Sample Demo Scan for 2 medium home-made ragi dosas.',
    nutritionSummaryEn:
      'Calcium- and iron-rich millet dosa with slow-release carbohydrates and high natural fiber.',
    nutritionSummaryTe:
      'కాల్షియం, ఇనుము మరియు పీచు పదార్థం సమృద్ధిగా ఉండే ఆరోగ్యకరమైన రాగి దోస.',
    healthContextNoteEn:
      'Low-glycemic millet choice that supports steady blood sugar, bone health, and sustained energy.',
    healthContextNoteTe:
      'రక్తంలో చక్కెరను స్థిరంగా ఉంచడానికి మరియు ఎముకల బలానికి రాగులు చాలా మంచివి.',
    previewImageUrl: '/src/assets/images/food_masala_dosa_1796323747741.jpg',
    isDemoScan: true,
  },
  {
    foodName: 'Yellow Moong Dal & Spinach',
    foodNameTe: 'పెసరపప్పు మరియు పాలకూర',
    estimatedGrams: 250,
    servingLabel: '1 Bowl Moong Dal (150g) + Spinach (100g)',
    isVegetarian: true,
    category: 'pulses',
    calories: 218,
    protein: 14.3,
    carbs: 31.1,
    fat: 4.3,
    fiber: 9.4,
    addedSugar: 0,
    iron: 5.8,
    calcium: 138,
    vitaminA: 484,
    vitaminB12: 0,
    vitaminC: 24.0,
    vitaminD: 0,
    vitaminE: 2.5,
    confidenceNote: 'Sample Demo Scan for cooked yellow moong dal paired with palak spinach.',
    nutritionSummaryEn:
      'High-protein, iron-dense Indian bowl pairing light lentils with Vitamin A and E leafy greens.',
    nutritionSummaryTe:
      'ప్రోటీన్, ఇనుము, విటమిన్ A మరియు E సమృద్ధిగా ఉండే పప్పు-పాలకూర కలయిక.',
    healthContextNoteEn:
      'High potassium and soluble fiber support heart wellness, while plant protein aids hormone balance.',
    healthContextNoteTe:
      'గుండె ఆరోగ్యానికి మరియు హార్మోన్ల సమతుల్యతకు ఈ పప్పు-ఆకుకూర కలయిక చాలా ఉపయోగపడుతుంది.',
    previewImageUrl: '/src/assets/images/food_dal_rice_thali_1796323747711.jpg',
    isDemoScan: true,
  },
  {
    foodName: 'Idli Sambar & Coconut Chutney',
    foodNameTe: 'ఇడ్లీ సాంబారు మరియు కొబ్బరి చట్నీ',
    estimatedGrams: 325,
    servingLabel: '3 Idlis + 1 Bowl Sambar (325g)',
    isVegetarian: true,
    category: 'traditional',
    calories: 344,
    protein: 12.2,
    carbs: 64.9,
    fat: 3.7,
    fiber: 6.6,
    addedSugar: 0.6,
    iron: 3.1,
    calcium: 91,
    vitaminA: 107,
    vitaminB12: 0,
    vitaminC: 12.8,
    vitaminD: 0,
    vitaminE: 0.9,
    confidenceNote: 'Sample Demo Scan based on 3 medium idlis (165g) with vegetable sambar (160g).',
    nutritionSummaryEn:
      'Light fermented South Indian breakfast rich in digestible carbs, lentil protein, and sambar vegetables.',
    nutritionSummaryTe:
      'సులభంగా జీర్ణమయ్యే ఇడ్లీ మరియు కూరగాయల సాంబారుతో కూడిన ఆరోగ్యకరమైన అల్పాహారం.',
    healthContextNoteEn:
      'Steamed and low in added fat; add a side of sprouts or boiled egg for extra protein satiety.',
    healthContextNoteTe:
      'ఆవిరిపై ఉడికించిన అల్పాహారం; అదనపు ప్రోటీన్ కోసం మొలకలు లేదా గుడ్డు చేర్చవచ్చు.',
    previewImageUrl: '/src/assets/images/food_idli_sambar_1796323746706.jpg',
    isDemoScan: true,
  },
];
