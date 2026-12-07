import { NUTRIENT_METADATA } from '../data/icmrGuidelines';
import { INDIAN_FOODS } from '../data/indianFoods';
import {
  DailyNutritionSummary,
  DietaryPreference,
  FoodItem,
  FoodLogEntry,
  FoodRecommendation,
  NutrientKey,
  NutrientProgress,
  NutrientStatus,
  NutrientValues,
  SugarStatus,
} from '../types/nutrition';

const ALL_NUTRIENT_KEYS: NutrientKey[] = [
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

export function roundNutrient(key: NutrientKey, value: number): number {
  if (
    key === 'calories' ||
    key === 'calcium' ||
    key === 'vitaminA' ||
    key === 'vitaminC' ||
    key === 'vitaminD'
  ) {
    return Math.round(value);
  }
  return Math.round(value * 10) / 10;
}

export function emptyNutrients(): NutrientValues {
  return {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    addedSugar: 0,
    iron: 0,
    calcium: 0,
    vitaminA: 0,
    vitaminB12: 0,
    vitaminC: 0,
    vitaminD: 0,
    vitaminE: 0,
  };
}

export function calculateNutrientsForGrams(
  per100g: NutrientValues,
  grams: number
): NutrientValues {
  const factor = Math.max(0, grams) / 100;
  const result = emptyNutrients();
  for (const key of ALL_NUTRIENT_KEYS) {
    result[key] = roundNutrient(key, per100g[key] * factor);
  }
  return result;
}

export function scaleNutrients(
  baseNutrients: NutrientValues,
  multiplier: number
): NutrientValues {
  const safeMult = Math.max(0, multiplier);
  const result = emptyNutrients();
  for (const key of ALL_NUTRIENT_KEYS) {
    result[key] = roundNutrient(key, baseNutrients[key] * safeMult);
  }
  return result;
}

export function summarizeDailyNutrition(
  entries: FoodLogEntry[],
  targets: NutrientValues,
  date: string,
  isSampleDemo = false
): DailyNutritionSummary {
  const totals = emptyNutrients();
  for (const entry of entries) {
    for (const key of ALL_NUTRIENT_KEYS) {
      totals[key] += entry.nutrients[key] || 0;
    }
  }

  for (const key of ALL_NUTRIENT_KEYS) {
    totals[key] = roundNutrient(key, totals[key]);
  }

  const progress = {} as Record<NutrientKey, NutrientProgress>;
  let sufficientCount = 0;
  let needsImprovementCount = 0;
  let belowTargetCount = 0;

  for (const key of ALL_NUTRIENT_KEYS) {
    const meta = NUTRIENT_METADATA[key];
    const actual = totals[key];
    const target = Math.max(0.1, targets[key]);
    // Remaining is clamped at 0 so excess intake never displays as a negative deficit
    const remaining = roundNutrient(key, Math.max(0, target - actual));
    const excess = roundNutrient(key, Math.max(0, actual - target));
    const percent = Math.round((actual / target) * 100);

    let status: NutrientStatus;
    let sugarStatus: SugarStatus | undefined;

    if (meta.kind === 'limit') {
      if (actual <= target * 0.75) {
        sugarStatus = 'within-limit';
        status = 'sufficient';
      } else if (actual <= target) {
        sugarStatus = 'near-limit';
        status = 'needs-improvement';
      } else {
        sugarStatus = 'exceeded-limit';
        status = 'below-target';
      }
    } else {
      if (percent >= 85) {
        status = 'sufficient';
      } else if (percent >= 55) {
        status = 'needs-improvement';
      } else {
        status = 'below-target';
      }
    }

    if (status === 'sufficient') sufficientCount += 1;
    else if (status === 'needs-improvement') needsImprovementCount += 1;
    else belowTargetCount += 1;

    progress[key] = {
      key,
      actual,
      target: targets[key],
      remaining,
      excess,
      percent,
      kind: meta.kind,
      status,
      sugarStatus,
    };
  }

  const coreKeys: NutrientKey[] = ['calories', 'protein', 'fiber', 'iron', 'calcium', 'vitaminC'];
  const coreSum = coreKeys.reduce(
    (acc, key) => acc + Math.min(100, progress[key].percent),
    0
  );
  const overallScorePercent = Math.round(coreSum / coreKeys.length);

  return {
    date,
    isSampleDemo,
    totals,
    progress,
    overallScorePercent,
    sufficientCount,
    needsImprovementCount,
    belowTargetCount,
  };
}

const GAP_REASONS: Record<
  Exclude<NutrientKey, 'calories' | 'carbs' | 'fat' | 'addedSugar'>,
  { en: string; te: string }
> = {
  protein: {
    en: 'Essential for muscle growth, tissue repair, and steady satiety. Pair dal with rice or add milk, paneer, chickpeas, or eggs.',
    te: 'కండరాల పెరుగుదల మరియు బలానికి ప్రోటీన్ అవసరం. పప్పు, శనగలు, పాలు, పన్నీర్ లేదా గుడ్లు చేర్చండి.',
  },
  iron: {
    en: 'Supports healthy blood hemoglobin and focus. Combine spinach, ragi, or pulses with Vitamin C foods for better absorption.',
    te: 'రక్తహీనతను తగ్గించి చురుకుదనాన్ని పెంచుతుంది. పాలకూర, రాగులు, పప్పులతో నిమ్మ లేదా ఉసిరి తీసుకోండి.',
  },
  calcium: {
    en: 'Strengthens growing bones and teeth. Curd, milk, ragi, and sesame seeds are affordable everyday sources.',
    te: 'బలమైన ఎముకలు మరియు దంతాలకు కాల్షియం అవసరం. పాలు, పెరుగు, రాగులు మరియు నువ్వులు తీసుకోండి.',
  },
  fiber: {
    en: 'Supports digestion and prevents energy crashes. Add whole fruits, sprouts, chapati, and leafy vegetables.',
    te: 'జీర్ణక్రియను మెరుగుపరిచి కడుపు నిండుగా ఉంచుతుంది. పండ్లు, మొలకలు, చపాతీ మరియు కూరగాయలు చేర్చండి.',
  },
  vitaminA: {
    en: 'Protects vision and immunity. Leafy greens like spinach and colorful vegetables supply natural beta-carotene.',
    te: 'కంటి చూపు మరియు రోగనిరోధక శక్తిని పెంచుతుంది. పాలకూర మరియు క్యారెట్ కూరలు చాలా మేలు చేస్తాయి.',
  },
  vitaminB12: {
    en: 'Keeps nerves and red blood cells healthy. Dairy (milk, curd, paneer) and eggs/fish are primary food sources.',
    te: 'నరాల ఆరోగ్యం మరియు రక్త కణాల కోసం అవసరం. పాలు, పెరుగు, పన్నీర్ లేదా గుడ్లు తీసుకోండి.',
  },
  vitaminC: {
    en: 'Boosts immunity and unlocks plant iron absorption. Just 1 fresh guava or amla covers your entire day.',
    te: 'రోగనిరోధక శక్తిని పెంచి ఇనుము శోషణకు తోడ్పడుతుంది. ఒక జామకాయ లేదా ఉసిరికాయ ఎంతో మేలు.',
  },
  vitaminD: {
    en: 'Helps the body absorb calcium for bone strength. Combine morning sunlight with fortified milk, eggs, or fish.',
    te: 'ఎముకల బలానికి కాల్షియం శోషణలో సహాయపడుతుంది. ఉదయపు ఎండతో పాటు పాలు, గుడ్లు లేదా చేపలు తీసుకోండి.',
  },
  vitaminE: {
    en: 'Protects cells from oxidative stress. A small handful of almonds, nuts, and spinach provides Vitamin E.',
    te: 'కణాలను రక్షించే యాంటీఆక్సిడెంట్. రోజూ కొన్ని బాదం గింజలు మరియు పాలకూర తీసుకోండి.',
  },
};

export function generatePersonalizedRecommendations(
  summary: DailyNutritionSummary,
  dietaryPreference: DietaryPreference
): FoodRecommendation[] {
  const priorityKeys: Array<
    Exclude<NutrientKey, 'calories' | 'carbs' | 'fat' | 'addedSugar'>
  > = [
    'protein',
    'iron',
    'calcium',
    'fiber',
    'vitaminC',
    'vitaminA',
    'vitaminB12',
    'vitaminD',
    'vitaminE',
  ];

  const gaps = priorityKeys
    .map((key) => summary.progress[key])
    .filter((item) => item.status !== 'sufficient' && item.remaining > 0)
    .sort((a, b) => a.percent - b.percent);

  const recommendations: FoodRecommendation[] = [];

  for (const gap of gaps.slice(0, 5)) {
    const key = gap.key as Exclude<
      NutrientKey,
      'calories' | 'carbs' | 'fat' | 'addedSugar'
    >;
    const meta = NUTRIENT_METADATA[key];

    const matchingFoods: FoodItem[] = INDIAN_FOODS.filter((food) => {
      if (dietaryPreference === 'vegetarian' && !food.isVegetarian) {
        return false;
      }
      return food.richIn.includes(key) || food.per100g[key] > 0;
    })
      .sort((a, b) => {
        const aTagged = a.richIn.includes(key) ? 1 : 0;
        const bTagged = b.richIn.includes(key) ? 1 : 0;
        if (aTagged !== bTagged) return bTagged - aTagged;
        return b.per100g[key] - a.per100g[key];
      })
      .slice(0, 3);

    if (matchingFoods.length > 0) {
      recommendations.push({
        nutrientKey: key,
        nutrientLabelEn: meta.labelEn,
        nutrientLabelTe: meta.labelTe,
        deficitAmount: gap.remaining,
        unit: meta.unit,
        foods: matchingFoods,
        reasonEn: GAP_REASONS[key].en,
        reasonTe: GAP_REASONS[key].te,
      });
    }
  }

  return recommendations;
}
