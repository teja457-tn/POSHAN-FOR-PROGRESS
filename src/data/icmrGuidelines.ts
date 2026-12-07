import {
  ActivityLevel,
  AgeCategoryKey,
  NutrientKey,
  NutrientMetadata,
  NutrientValues,
  PersonalizedRequirements,
  UserProfile,
} from '../types/nutrition';

export const NUTRIENT_METADATA: Record<NutrientKey, NutrientMetadata> = {
  calories: {
    key: 'calories',
    labelEn: 'Daily Energy (Calories)',
    labelTe: 'రోజువారీ శక్తి (కేలరీలు)',
    unit: 'kcal',
    kind: 'estimated',
    explanationEn:
      'Estimated energy needed for growth, school/work activity, and healthy body weight.',
    explanationTe:
      'పెరుగుదల, రోజువారీ పనులు మరియు ఆరోగ్యకరమైన బరువు కోసం అవసరమైన అంచనా శక్తి.',
  },
  protein: {
    key: 'protein',
    labelEn: 'Protein',
    labelTe: 'ప్రోటీన్ (మాంసకృత్తులు)',
    unit: 'g',
    kind: 'recommended',
    explanationEn:
      'Builds muscles, immunity, enzymes, and supports growth in children and teens.',
    explanationTe:
      'కండరాలు, రోగనిరోధక శక్తి మరియు పిల్లలు, టీనేజర్ల పెరుగుదలకు సహాయపడుతుంది.',
  },
  carbs: {
    key: 'carbs',
    labelEn: 'Carbohydrates',
    labelTe: 'కార్బోహైడ్రేట్లు (పిండి పదార్థాలు)',
    unit: 'g',
    kind: 'estimated',
    explanationEn:
      'Primary fuel for the brain and active muscles (ideally 50–60% of daily energy from whole grains and millets).',
    explanationTe:
      'మెదడు మరియు కండరాలకు ప్రధాన శక్తి వనరు (తృణధాన్యాలు, చిరుధాన్యాల నుండి లభిస్తుంది).',
  },
  fat: {
    key: 'fat',
    labelEn: 'Healthy Fats',
    labelTe: 'కొవ్వులు (ఫ్యాట్స్)',
    unit: 'g',
    kind: 'estimated',
    explanationEn:
      'Supports brain development, hormone balance, and absorption of Vitamins A, D, and E.',
    explanationTe:
      'మెదడు అభివృద్ధి మరియు విటమిన్ A, D, E శోషణకు అవసరమైన శక్తి వనరు.',
  },
  fiber: {
    key: 'fiber',
    labelEn: 'Dietary Fiber',
    labelTe: 'పీచు పదార్థం (ఫైబర్)',
    unit: 'g',
    kind: 'recommended',
    explanationEn:
      'Improves digestion, gut health, and keeps blood sugar steady (~15g per 1000 kcal).',
    explanationTe:
      'జీర్ణక్రియను మెరుగుపరుస్తుంది మరియు రక్తంలో చక్కెర స్థాయిని సమతుల్యం చేస్తుంది.',
  },
  addedSugar: {
    key: 'addedSugar',
    labelEn: 'Added Sugar Limit',
    labelTe: 'అదనపు చక్కెర పరిమితి',
    unit: 'g',
    kind: 'limit',
    explanationEn:
      'Upper daily limit (ICMR-NIN recommends keeping added/free sugar below 5% of total calories). Lower is better.',
    explanationTe:
      'గరిష్ట రోజువారీ పరిమితి మాత్రమే (లక్ష్యం కాదు). అదనపు చక్కెర తక్కువగా తీసుకోవడం మంచిది.',
  },
  iron: {
    key: 'iron',
    labelEn: 'Iron',
    labelTe: 'ఇనుము (ఐరన్)',
    unit: 'mg',
    kind: 'recommended',
    explanationEn:
      'Carries oxygen in blood and prevents anemia, fatigue, and poor concentration.',
    explanationTe:
      'రక్తంలో ఆక్సిజన్‌ను సరఫరా చేసి రక్తహీనత మరియు అలసటను నివారిస్తుంది.',
  },
  calcium: {
    key: 'calcium',
    labelEn: 'Calcium',
    labelTe: 'కాల్షియం',
    unit: 'mg',
    kind: 'recommended',
    explanationEn:
      'Essential for strong bones, teeth, and peak bone mass during childhood and adulthood.',
    explanationTe:
      'బలమైన ఎముకలు, దంతాలు మరియు కండరాల పనితీరుకు ఎంతో అవసరం.',
  },
  vitaminA: {
    key: 'vitaminA',
    labelEn: 'Vitamin A',
    labelTe: 'విటమిన్ A',
    unit: 'µg',
    kind: 'recommended',
    explanationEn:
      'Protects eyesight, skin health, and strengthens resistance to infections.',
    explanationTe:
      'కంటి చూపు, చర్మ ఆరోగ్యం మరియు వ్యాధి నిరోధక శక్తిని కాపాడుతుంది.',
  },
  vitaminB12: {
    key: 'vitaminB12',
    labelEn: 'Vitamin B12',
    labelTe: 'విటమిన్ B12',
    unit: 'µg',
    kind: 'recommended',
    explanationEn:
      'Supports nerve function and healthy red blood cell formation (often low in strict vegetarian diets without dairy).',
    explanationTe:
      'నరాల ఆరోగ్యం మరియు ఎర్ర రక్త కణాల తయారీకి సహాయపడుతుంది.',
  },
  vitaminC: {
    key: 'vitaminC',
    labelEn: 'Vitamin C',
    labelTe: 'విటమిన్ C',
    unit: 'mg',
    kind: 'recommended',
    explanationEn:
      'Boosts iron absorption from plant foods like spinach and dal, and supports immunity.',
    explanationTe:
      'రోగనిరోధక శక్తిని పెంచి, ఆకుకూరలు, పప్పుల నుండి ఐరన్ శోషణకు సహాయపడుతుంది.',
  },
  vitaminD: {
    key: 'vitaminD',
    labelEn: 'Vitamin D',
    labelTe: 'విటమిన్ D',
    unit: 'IU',
    kind: 'recommended',
    explanationEn:
      'Works with calcium for bone strength (600 IU/day recommended alongside safe morning sunlight).',
    explanationTe:
      'కాల్షియం శోషణకు మరియు ఎముకల బలానికి అవసరం (ఉదయపు ఎండతో పాటు).',
  },
  vitaminE: {
    key: 'vitaminE',
    labelEn: 'Vitamin E',
    labelTe: 'విటమిన్ E',
    unit: 'mg',
    kind: 'recommended',
    explanationEn:
      'Antioxidant vitamin that protects cells and supports skin and immune health.',
    explanationTe:
      'కణాలను రక్షించే యాంటీఆక్సిడెంట్ మరియు చర్మ, రోగనిరోధక ఆరోగ్యానికి తోడ్పడుతుంది.',
  },
};

export function getAgeCategory(age: number): {
  key: AgeCategoryKey;
  labelEn: string;
  labelTe: string;
  range: string;
} {
  if (age <= 8) {
    return {
      key: 'children',
      labelEn: 'Children',
      labelTe: 'పిల్లలు',
      range: '4–8 yrs',
    };
  }
  if (age <= 13) {
    return {
      key: 'pre-teenagers',
      labelEn: 'Pre-Teenagers',
      labelTe: 'ప్రీ-టీనేజర్లు',
      range: '9–13 yrs',
    };
  }
  if (age <= 18) {
    return {
      key: 'teenagers',
      labelEn: 'Teenagers',
      labelTe: 'టీనేజర్లు',
      range: '14–18 yrs',
    };
  }
  if (age <= 30) {
    return {
      key: 'young-adults',
      labelEn: 'Young Adults',
      labelTe: 'యువకులు',
      range: '19–30 yrs',
    };
  }
  if (age <= 50) {
    return {
      key: 'adults',
      labelEn: 'Adults',
      labelTe: 'పెద్దలు',
      range: '31–50 yrs',
    };
  }
  return {
    key: 'older-adults',
    labelEn: 'Older Adults',
    labelTe: 'సీనియర్ పెద్దలు',
    range: '51–60 yrs',
  };
}

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.0,
  moderate: 1.18,
  heavy: 1.38,
};

/**
 * Computes ICMR-NIN (2020/2024 RDA & EAR) personalized daily targets
 * across ages 4–60, differentiated by age group, sex, activity level,
 * and weight-adjusted protein/energy scaling.
 */
export function calculateICMRRequirements(profile: UserProfile): PersonalizedRequirements {
  const age = Math.min(60, Math.max(4, Math.round(profile.age)));
  const ageCat = getAgeCategory(age);
  const isFemale = profile.gender === 'female';
  const activityMult = ACTIVITY_FACTOR[profile.activityLevel];

  let baseCalories = 1800;
  let protein = 45;
  let iron = 15;
  let calcium = 1000;
  let vitaminA = 800;
  let vitaminB12 = 2.2;
  let vitaminC = 65;
  let vitaminD = 600;
  let vitaminE = 8;

  // Age-and-sex specific ICMR-NIN 2020/2024 reference brackets
  if (age <= 6) {
    // ICMR-NIN 4-6 yrs
    baseCalories = 1360;
    protein = 16;
    iron = 11;
    calcium = 550;
    vitaminA = 510;
    vitaminB12 = 1.2;
    vitaminC = 35;
    vitaminD = 600;
    vitaminE = 6;
  } else if (age <= 8) {
    // ICMR-NIN 7-8 yrs (subset of 7-9 yrs)
    baseCalories = 1620;
    protein = 22;
    iron = 15;
    calcium = 650;
    vitaminA = 600;
    vitaminB12 = 2.2;
    vitaminC = 45;
    vitaminD = 600;
    vitaminE = 7;
  } else if (age <= 10) {
    // 9-10 yrs transition
    baseCalories = isFemale ? 1850 : 1950;
    protein = 27;
    iron = isFemale ? 18 : 16;
    calcium = 750;
    vitaminA = 700;
    vitaminB12 = 2.2;
    vitaminC = 50;
    vitaminD = 600;
    vitaminE = 8;
  } else if (age <= 13) {
    // ICMR-NIN 10-12 / 13 yrs
    baseCalories = isFemale ? 2060 : 2220;
    protein = isFemale ? 33 : 32;
    iron = isFemale ? 28 : 16;
    calcium = 850;
    vitaminA = 790;
    vitaminB12 = 2.2;
    vitaminC = 55;
    vitaminD = 600;
    vitaminE = 8.5;
  } else if (age <= 15) {
    // ICMR-NIN 13-15 yrs
    baseCalories = isFemale ? 2400 : 2860;
    protein = isFemale ? 43 : 45;
    iron = isFemale ? 30 : 22;
    calcium = 1000;
    vitaminA = 890;
    vitaminB12 = 2.2;
    vitaminC = 65;
    vitaminD = 600;
    vitaminE = 9;
  } else if (age <= 18) {
    // ICMR-NIN 16-18 yrs
    baseCalories = isFemale ? 2500 : 3320;
    protein = isFemale ? 46 : 55;
    iron = isFemale ? 32 : 26;
    calcium = 1050;
    vitaminA = isFemale ? 860 : 1000;
    vitaminB12 = 2.2;
    vitaminC = isFemale ? 70 : 85;
    vitaminD = 600;
    vitaminE = 10;
  } else if (age <= 30) {
    // ICMR-NIN Adult (19-30 yrs) sedentary base -> scaled by activity
    baseCalories = isFemale ? 1660 : 2110;
    protein = Math.round(Math.max(isFemale ? 46 : 54, profile.weightKg * 0.83));
    iron = isFemale ? 29 : 19;
    calcium = 1000;
    vitaminA = isFemale ? 840 : 1000;
    vitaminB12 = 2.2;
    vitaminC = isFemale ? 65 : 80;
    vitaminD = 600;
    vitaminE = 10;
  } else if (age <= 50) {
    // ICMR-NIN Adult (31-50 yrs)
    baseCalories = isFemale ? 1620 : 2060;
    protein = Math.round(Math.max(isFemale ? 46 : 54, profile.weightKg * 0.83));
    iron = isFemale ? 29 : 19;
    calcium = 1000;
    vitaminA = isFemale ? 840 : 1000;
    vitaminB12 = 2.2;
    vitaminC = isFemale ? 65 : 80;
    vitaminD = 600;
    vitaminE = 10;
  } else {
    // ICMR-NIN Older Adults (51-60 yrs): slightly lower BMR, higher calcium for bone preservation, post-menopause iron normalization
    baseCalories = isFemale ? 1540 : 1940;
    protein = Math.round(Math.max(isFemale ? 46 : 54, profile.weightKg * 0.9));
    iron = 19;
    calcium = 1000;
    vitaminA = isFemale ? 840 : 1000;
    vitaminB12 = 2.2;
    vitaminC = isFemale ? 65 : 80;
    vitaminD = 600;
    vitaminE = 10;
  }

  // Activity adjustment: for adults, ICMR-NIN gives explicit sedentary -> moderate -> heavy ratios
  // For children & teens, moderate is baseline (~1.05x) and sedentary/heavy adjust modestly
  let calories = baseCalories;
  if (age >= 19) {
    calories = Math.round((baseCalories * activityMult) / 10) * 10;
  } else {
    const youthFactor =
      profile.activityLevel === 'sedentary'
        ? 0.92
        : profile.activityLevel === 'moderate'
        ? 1.0
        : 1.12;
    calories = Math.round((baseCalories * youthFactor) / 10) * 10;
    if (profile.activityLevel === 'heavy') {
      protein = Math.round(protein * 1.08);
    }
  }

  // Macronutrient distribution aligned with ICMR-NIN AMDR (Carbs ~55%, Fat ~25%)
  const proteinCalories = protein * 4;
  const fatCalories = calories * 0.25;
  const fat = Math.round(fatCalories / 9);
  const carbs = Math.round(Math.max(100, (calories - proteinCalories - fat * 9) / 4));

  // Fiber: ICMR-NIN 30g/2000 kcal (15g per 1000 kcal), minimum 18g for young kids
  const fiber = Math.max(18, Math.round((calories / 1000) * 15));

  // Added sugar upper limit: strictly < 5% of daily calories (WHO / ICMR-NIN Dietary Guidelines for Indians 2024)
  // 1g sugar = 4 kcal -> e.g., 2000 kcal -> 25g max limit
  const addedSugar = Math.max(15, Math.round((calories * 0.05) / 4));

  const targets: NutrientValues = {
    calories,
    protein,
    carbs,
    fat,
    fiber,
    addedSugar,
    iron,
    calcium,
    vitaminA,
    vitaminB12,
    vitaminC,
    vitaminD,
    vitaminE,
  };

  return {
    ageCategory: ageCat.key,
    ageCategoryLabelEn: ageCat.labelEn,
    ageCategoryLabelTe: ageCat.labelTe,
    ageRangeLabel: ageCat.range,
    referenceSource: 'ICMR-NIN RDA & Dietary Guidelines for Indians (2020–2024)',
    targets,
  };
}
