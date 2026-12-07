import { Language, MealCategory } from '../types/nutrition';

export interface Translations {
  brandTitle: string;
  featureSubtitle: string;
  navDashboard: string;
  navFoodLog: string;
  navScanner: string;
  navReports: string;
  navProfile: string;
  primaryCtaLogFood: string;
  languageLabel: string;
  largeTextLabel: string;
  voiceReadSummary: string;
  voiceStop: string;
  voiceNotSupported: string;

  // Hero / Context
  heroKicker: string;
  heroHeading: string;
  heroSubheading: string;
  icmrNote: string;

  // Profile
  profileTitle: string;
  profileSubtitle: string;
  quickPresetLabel: string;
  nameLabel: string;
  ageLabel: string;
  ageUnit: string;
  genderLabel: string;
  female: string;
  male: string;
  heightLabel: string;
  weightLabel: string;
  activityLabel: string;
  sedentary: string;
  moderate: string;
  heavy: string;
  dietLabel: string;
  vegetarian: string;
  nonVegetarian: string;
  ageCategoryLabel: string;
  ageCategoriesTitle: string;

  // Requirements table
  requirementsTitle: string;
  requirementsSubtitle: string;
  badgeEstimated: string;
  badgeRecommended: string;
  badgeLimit: string;
  sugarLimitNote: string;

  // Food Entry
  foodEntryTitle: string;
  foodEntrySubtitle: string;
  searchFoodPlaceholder: string;
  allFoods: string;
  vegOnly: string;
  mealLabel: string;
  servingUnitLabel: string;
  quantityLabel: string;
  estimatedWeight: string;
  addFoodBtn: string;
  updateFoodBtn: string;
  cancelEdit: string;
  todaysLogTitle: string;
  emptyLogTitle: string;
  emptyLogDesc: string;
  edit: string;
  remove: string;

  // Meals
  meals: Record<MealCategory, string>;

  // Dashboard
  dashboardTitle: string;
  calorieProgressTitle: string;
  macroCardsTitle: string;
  mineralCardsTitle: string;
  vitaminCardsTitle: string;
  consumed: string;
  target: string;
  upperLimit: string;
  remaining: string;
  excessMet: string;
  remainingAllowance: string;
  overLimit: string;
  statusSufficient: string;
  statusNeedsImprovement: string;
  statusBelowTarget: string;
  sugarWithinLimit: string;
  sugarNearLimit: string;
  sugarExceeded: string;
  comparisonChartTitle: string;
  weeklyTrendTitle: string;
  sampleBaselineBadge: string;

  // Recommendations
  recommendationsTitle: string;
  recommendationsSubtitle: string;
  allTargetsMetTitle: string;
  allTargetsMetDesc: string;
  quickAdd: string;
  whyBeneficial: string;

  // Scanner
  scannerTitle: string;
  scannerSubtitle: string;
  scannerUploadLabel: string;
  scannerDescPlaceholder: string;
  scannerAnalyzeBtn: string;
  scannerAnalyzing: string;
  scannerSampleLabel: string;
  scannerSampleTag: string;
  scannerConfirmBanner: string;
  scannerConfirmAddBtn: string;
  scannerDiscardBtn: string;

  // Reports
  reportsTitle: string;
  reportsSubtitle: string;
  todayReportTab: string;
  weeklyReportTab: string;
  historyTab: string;
  downloadSummaryBtn: string;
  printReportBtn: string;
  healthyProgressLabel: string;
  sampleDataLabel: string;

  // Health Guidelines
  guidelinesTitle: string;
  guideline1: string;
  guideline2: string;
  guideline3: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandTitle: 'Poshan for Progress',
    featureSubtitle: 'My Daily Nutrition Tracker – Personalized Nutrition Dashboard',
    navDashboard: 'Dashboard',
    navFoodLog: 'Food Entry',
    navScanner: 'AI Scanner',
    navReports: 'Reports',
    navProfile: 'Profile',
    primaryCtaLogFood: 'Explore Healthy Foods',
    languageLabel: 'Language',
    largeTextLabel: 'Large Text',
    voiceReadSummary: 'Read Aloud',
    voiceStop: 'Stop Voice',
    voiceNotSupported: 'Voice reading is not supported in this browser.',

    heroKicker: 'My Daily Nutrition Tracker · ICMR-NIN Guide (Ages 4–60)',
    heroHeading: 'Food that nourishes life.',
    heroSubheading:
      'Discover nutritious foods, understand what you eat, and make healthier choices for yourself and your family.',
    icmrNote:
      'Targets dynamically adapt to age group, sex, weight, and activity level.',

    profileTitle: 'User Profile & Age Category',
    profileSubtitle:
      'Adjust age, sex, body measurements, activity level, and food preference to compute age-appropriate ICMR-NIN requirements.',
    quickPresetLabel: 'Sample Profiles:',
    nameLabel: 'Profile Name',
    ageLabel: 'Age (4–60)',
    ageUnit: 'yrs',
    genderLabel: 'Sex (for ICMR-NIN reference)',
    female: 'Female',
    male: 'Male',
    heightLabel: 'Height (cm)',
    weightLabel: 'Weight (kg)',
    activityLabel: 'Physical Activity',
    sedentary: 'Sedentary',
    moderate: 'Moderate',
    heavy: 'Heavy / Active',
    dietLabel: 'Dietary Preference',
    vegetarian: 'Vegetarian',
    nonVegetarian: 'Non-Vegetarian',
    ageCategoryLabel: 'Life Stage Category',
    ageCategoriesTitle: 'Age Group Brackets',

    requirementsTitle: 'Personalized Daily Nutrition Targets',
    requirementsSubtitle:
      'Clearly distinguishing estimated energy needs, recommended nutrient intakes (RDA), and upper safety limits.',
    badgeEstimated: 'Estimated Need',
    badgeRecommended: 'Recommended Intake',
    badgeLimit: 'Upper Limit (Do not exceed)',
    sugarLimitNote:
      'Added sugar is a daily ceiling (<5% of calories), not a nutrient goal to reach.',

    foodEntryTitle: 'Daily Food Intake Entry',
    foodEntrySubtitle:
      'Search Indian home foods, choose realistic servings in grams, cups, or pieces, and track each meal.',
    searchFoodPlaceholder: 'Search idli, dal, ragi, spinach, milk, guava...',
    allFoods: 'All Foods',
    vegOnly: 'Vegetarian Only',
    mealLabel: 'Meal Category',
    servingUnitLabel: 'Serving Unit',
    quantityLabel: 'Quantity',
    estimatedWeight: 'Calculated Weight',
    addFoodBtn: 'Add Food to Log',
    updateFoodBtn: 'Save Changes',
    cancelEdit: 'Cancel',
    todaysLogTitle: "Selected Day's Food Log",
    emptyLogTitle: 'No meals logged for this day yet',
    emptyLogDesc:
      'Search an Indian dish above or use the AI Food Scanner to confirm and log your first meal.',
    edit: 'Edit',
    remove: 'Delete',

    meals: {
      breakfast: 'Breakfast',
      'morning-snacks': 'Morning Snacks',
      lunch: 'Lunch',
      'evening-snacks': 'Evening Snacks',
      dinner: 'Dinner',
    },

    dashboardTitle: 'Interactive Nutrition Dashboard',
    calorieProgressTitle: 'Daily Energy & Macronutrients',
    macroCardsTitle: 'Macronutrients & Limits',
    mineralCardsTitle: 'Essential Minerals',
    vitaminCardsTitle: 'Essential Vitamins',
    consumed: 'Consumed',
    target: 'Target',
    upperLimit: 'Max Limit',
    remaining: 'Remaining',
    excessMet: 'Target met',
    remainingAllowance: 'Allowance left',
    overLimit: 'Over limit',
    statusSufficient: 'Sufficient',
    statusNeedsImprovement: 'Needs Improvement',
    statusBelowTarget: 'Below Target',
    sugarWithinLimit: 'Sufficient (Within Limit)',
    sugarNearLimit: 'Needs Improvement (Near Limit)',
    sugarExceeded: 'Exceeded Limit',
    comparisonChartTitle: 'Target vs Actual Nutrient Comparison (% of Daily Target)',
    weeklyTrendTitle: '7-Day Calorie & Protein Progress',
    sampleBaselineBadge: 'Includes labeled sample baseline for past days',

    recommendationsTitle: 'Personalized Indian Food Recommendations',
    recommendationsSubtitle:
      'Affordable, locally available foods tailored to close your current nutritional gaps.',
    allTargetsMetTitle: 'Balanced Intake Achieved Today',
    allTargetsMetDesc:
      'Your logged meals are meeting your primary macro and micronutrient targets. Keep enjoying diverse whole foods and hydration.',
    quickAdd: 'Quick Add',
    whyBeneficial: 'Why it helps:',

    scannerTitle: 'AI Food Scanner',
    scannerSubtitle:
      'Upload a meal photo or describe your Indian plate. Review and confirm nutrients before adding to your daily log.',
    scannerUploadLabel: 'Upload Meal Photo (JPG / PNG)',
    scannerDescPlaceholder: 'Or describe your meal, e.g. "2 idlis with 1 cup sambar and 1 boiled egg"',
    scannerAnalyzeBtn: 'Analyze Food',
    scannerAnalyzing: 'Analyzing meal nutrition...',
    scannerSampleLabel: 'Sample Demo Scans (Try without a photo):',
    scannerSampleTag: 'Sample Demo Scan — Confirm before logging',
    scannerConfirmBanner:
      'Review detected nutrition below. Nothing is added to your food log until you confirm.',
    scannerConfirmAddBtn: 'Confirm & Add to Daily Log',
    scannerDiscardBtn: 'Discard Scan',

    reportsTitle: 'Daily & Weekly Nutrition Reports',
    reportsSubtitle:
      'Review daily intake vs ICMR-NIN targets, browse your 7-day food history, and download a summary.',
    todayReportTab: "Today's Report",
    weeklyReportTab: 'Weekly Trends',
    historyTab: 'Daily Food History',
    downloadSummaryBtn: 'Download Summary (.txt)',
    printReportBtn: 'Print / Save PDF',
    healthyProgressLabel: 'Days Meeting >=75% Core Targets',
    sampleDataLabel: 'Sample Demo Data',

    guidelinesTitle: 'Important Health & Nutrition Guidelines',
    guideline1:
      'General Education Only: This dashboard provides general nutrition education based on ICMR-NIN Indian dietary reference values and IFCT food composition estimates. It does not provide medical diagnosis or treatment.',
    guideline2:
      'Guidance for Children & Teenagers: Users aged 4–18 years should review age-appropriate recommendations together with a parent or guardian.',
    guideline3:
      'Medical Conditions: Pregnancy, lactation, diabetes, kidney disease, anemia, or food allergies require individualized guidance from a qualified physician or registered dietitian.',
  },
  te: {
    brandTitle: 'పోషణ్ ఫర్ ప్రోగ్రెస్',
    featureSubtitle: 'నా రోజువారీ పోషకాహార ట్రాకర్ – వ్యక్తిగత పోషణ డ్యాష్‌బోర్డ్',
    navDashboard: 'డ్యాష్‌బోర్డ్',
    navFoodLog: 'ఆహార నమోదు',
    navScanner: 'AI స్కానర్',
    navReports: 'నివేదికలు',
    navProfile: 'ప్రొఫైల్',
    primaryCtaLogFood: 'ఆరోగ్యకరమైన ఆహారాలు చూడండి',
    languageLabel: 'భాష',
    largeTextLabel: 'పెద్ద అక్షరాలు',
    voiceReadSummary: 'వినండి',
    voiceStop: 'వాయిస్ ఆపండి',
    voiceNotSupported: 'ఈ బ్రౌజర్‌లో వాయిస్ రీడింగ్ అందుబాటులో లేదు.',

    heroKicker: 'నా రోజువారీ పోషకాహార ట్రాకర్ · ICMR-NIN మార్గదర్శి (4–60 సం.లు)',
    heroHeading: 'జీవితాన్ని పోషించే ఆహారం.',
    heroSubheading:
      'పోషకమైన భారతీయ ఆహారాలను తెలుసుకోండి, మీరు తినే ఆహారాన్ని అర్థం చేసుకోండి మరియు మీ కుటుంబానికి ఆరోగ్యకరమైన ఎంపికలు చేయండి.',
    icmrNote:
      'వయస్సు, లింగం, బరువు మరియు శారీరక శ్రమ ఆధారంగా లక్ష్యాలు స్వయంచాలకంగా మారుతాయి.',

    profileTitle: 'వినియోగదారు ప్రొఫైల్ మరియు వయస్సు వర్గం',
    profileSubtitle:
      'మీ వయస్సు, లింగం, ఎత్తు, బరువు మరియు ఆహార అలవాట్లను ఎంచుకుని ICMR-NIN ప్రకారం మీ రోజువారీ అవసరాలను తెలుసుకోండి.',
    quickPresetLabel: 'నమూనా ప్రొఫైళ్లు:',
    nameLabel: 'పేరు',
    ageLabel: 'వయస్సు (4–60)',
    ageUnit: 'సం.లు',
    genderLabel: 'లింగం (పోషణ గణన కోసం)',
    female: 'స్త్రీ',
    male: 'పురుషుడు',
    heightLabel: 'ఎత్తు (సెం.మీ)',
    weightLabel: 'బరువు (కి.గ్రా)',
    activityLabel: 'శారీరక శ్రమ స్థాయి',
    sedentary: 'తక్కువ శ్రమ',
    moderate: 'మధ్యస్థ శ్రమ',
    heavy: 'ఎక్కువ శ్రమ',
    dietLabel: 'ఆహార ప్రాధాన్యత',
    vegetarian: 'శాఖాహారం',
    nonVegetarian: 'మాంసాహారం',
    ageCategoryLabel: 'వయస్సు వర్గం',
    ageCategoriesTitle: 'వయస్సు శ్రేణులు',

    requirementsTitle: 'వ్యక్తిగత రోజువారీ పోషకాహార లక్ష్యాలు',
    requirementsSubtitle:
      'అంచనా కేలరీలు, సిఫార్సు చేసిన పోషకాలు మరియు గరిష్ట పరిమితుల మధ్య స్పష్టమైన తేడా చూపబడింది.',
    badgeEstimated: 'అంచనా అవసరం',
    badgeRecommended: 'సిఫార్సు చేసిన మోతాదు',
    badgeLimit: 'గరిష్ట పరిమితి (మించకూడదు)',
    sugarLimitNote:
      'అదనపు చక్కెర అనేది రోజువారీ గరిష్ట పరిమితి మాత్రమే (మొత్తం కేలరీలలో 5% లోపు).',

    foodEntryTitle: 'రోజువారీ ఆహార నమోదు',
    foodEntrySubtitle:
      'భారతీయ ఆహారాలను వెతికి గ్రాములు, కప్పులు లేదా ముక్కల రూపంలో మీ భోజనాన్ని నమోదు చేయండి.',
    searchFoodPlaceholder: 'ఇడ్లీ, పప్పు, రాగి, పాలకూర, పాలు, జామకాయ వెతకండి...',
    allFoods: 'అన్ని ఆహారాలు',
    vegOnly: 'శాఖాహారం మాత్రమే',
    mealLabel: 'భోజన సమయం',
    servingUnitLabel: 'కొలత రకం',
    quantityLabel: 'పరిమాణం',
    estimatedWeight: 'లెక్కించిన బరువు',
    addFoodBtn: 'లాగ్‌లో చేర్చండి',
    updateFoodBtn: 'మార్పులు సేవ్ చేయండి',
    cancelEdit: 'రద్దు చేయండి',
    todaysLogTitle: 'ఎంచుకున్న రోజు ఆహార జాబితా',
    emptyLogTitle: 'ఈ రోజుకు ఇంకా ఆహారం నమోదు చేయలేదు',
    emptyLogDesc:
      'పైన భారతీయ ఆహారాన్ని వెతికి జోడించండి లేదా AI ఫుడ్ స్కానర్‌తో స్కాన్ చేసి నిర్ధారించండి.',
    edit: 'మార్చండి',
    remove: 'తొలగించండి',

    meals: {
      breakfast: 'అల్పాహారం (బ్రేక్‌ఫాస్ట్)',
      'morning-snacks': 'ఉదయం చిరుతిండి',
      lunch: 'మధ్యాహ్న భోజనం',
      'evening-snacks': 'సాయంత్రం చిరుతిండి',
      dinner: 'రాత్రి భోజనం',
    },

    dashboardTitle: 'ఇంటరాక్టివ్ పోషకాహార డ్యాష్‌బోర్డ్',
    calorieProgressTitle: 'రోజువారీ శక్తి మరియు ప్రధాన పోషకాలు',
    macroCardsTitle: 'మాక్రోన్యూట్రియెంట్లు మరియు పరిమితులు',
    mineralCardsTitle: 'ముఖ్యమైన ఖనిజాలు',
    vitaminCardsTitle: 'ముఖ్యమైన విటమిన్లు',
    consumed: 'తీసుకున్నది',
    target: 'లక్ష్యం',
    upperLimit: 'గరిష్ట పరిమితి',
    remaining: 'మిగిలినది',
    excessMet: 'లక్ష్యం పూర్తయింది',
    remainingAllowance: 'మిగిలిన పరిమితి',
    overLimit: 'పరిమితి మించింది',
    statusSufficient: 'సరిపోయినంత',
    statusNeedsImprovement: 'మెరుగుదల అవసరం',
    statusBelowTarget: 'లక్ష్యం కంటే తక్కువ',
    sugarWithinLimit: 'సరిపోయినంత (పరిమితిలో ఉంది)',
    sugarNearLimit: 'మెరుగుదల అవసరం (పరిమితికి దగ్గరలో)',
    sugarExceeded: 'పరిమితి మించింది',
    comparisonChartTitle: 'లక్ష్యం vs తీసుకున్న పోషకాల పోలిక (%)',
    weeklyTrendTitle: '7-రోజుల కేలరీ మరియు ప్రోటీన్ పురోగతి',
    sampleBaselineBadge: 'గత రోజులకు నమూనా డేటా చూపబడింది',

    recommendationsTitle: 'వ్యక్తిగత భారతీయ ఆహార సిఫార్సులు',
    recommendationsSubtitle:
      'మీలో తక్కువగా ఉన్న పోషకాలను భర్తీ చేయడానికి చౌకైన, స్థానికంగా లభించే ఆహారాలు.',
    allTargetsMetTitle: 'ఈ రోజు సమతుల్య పోషకాహారం లభించింది',
    allTargetsMetDesc:
      'మీరు తీసుకున్న ఆహారం ప్రధాన పోషక లక్ష్యాలను చేరుకుంది. వివిధ రకాల తాజా ఆహారం మరియు నీరు కొనసాగించండి.',
    quickAdd: 'త్వరగా చేర్చండి',
    whyBeneficial: 'ఎందుకు మంచిది:',

    scannerTitle: 'AI ఫుడ్ స్కానర్',
    scannerSubtitle:
      'భోజన ఫోటోను అప్‌లోడ్ చేయండి లేదా వివరించండి. నిర్ధారించిన తర్వాతే మీ రోజువారీ లాగ్‌లో చేర్చబడుతుంది.',
    scannerUploadLabel: 'భోజన ఫోటో అప్‌లోడ్ చేయండి (JPG / PNG)',
    scannerDescPlaceholder: 'లేదా ఆహారాన్ని వివరించండి, ఉదా: "2 ఇడ్లీలు, 1 కప్పు సాంబారు మరియు ఉడికించిన గుడ్డు"',
    scannerAnalyzeBtn: 'పోషకాలను విశ్లేషించండి',
    scannerAnalyzing: 'పోషక వివరాలు విశ్లేషిస్తున్నాము...',
    scannerSampleLabel: 'నమూనా డెమో స్కాన్లు (ఫోటో లేకుండా ప్రయత్నించండి):',
    scannerSampleTag: 'నమూనా డెమో స్కాన్ — నిర్ధారించిన తర్వాతే లాగ్ అవుతుంది',
    scannerConfirmBanner:
      'దిగువ ఉన్న పోషక వివరాలను పరిశీలించండి. మీరు నిర్ధారించే వరకు ఆహార లాగ్‌లో చేర్చబడదు.',
    scannerConfirmAddBtn: 'నిర్ధారించి రోజువారీ లాగ్‌లో చేర్చండి',
    scannerDiscardBtn: 'రద్దు చేయండి',

    reportsTitle: 'రోజువారీ మరియు వారపు పోషకాహార నివేదికలు',
    reportsSubtitle:
      'ICMR-NIN లక్ష్యాలతో పోలిక, 7-రోజుల ఆహార చరిత్ర మరియు డౌన్‌లోడ్ చేయగల సారాంశాన్ని చూడండి.',
    todayReportTab: 'నేటి నివేదిక',
    weeklyReportTab: 'వారపు ధోరణి',
    historyTab: 'రోజువారీ ఆహార చరిత్ర',
    downloadSummaryBtn: 'నివేదిక డౌన్‌లోడ్ (.txt)',
    printReportBtn: 'ప్రింట్ / PDF సేవ్',
    healthyProgressLabel: '75%+ లక్ష్యాలను చేరిన రోజులు',
    sampleDataLabel: 'నమూనా డెమో డేటా',

    guidelinesTitle: 'ముఖ్యమైన ఆరోగ్య మరియు పోషకాహార సూచనలు',
    guideline1:
      'సాధారణ అవగాహన కోసం మాత్రమే: ఈ డ్యాష్‌బోర్డ్ ICMR-NIN భారతీయ ఆహార మార్గదర్శకాల ఆధారంగా సాధారణ పోషకాహార సమాచారాన్ని అందిస్తుంది. ఇది వైద్య నిర్ధారణ లేదా చికిత్స కాదు.',
    guideline2:
      'పిల్లలు మరియు టీనేజర్లకు సూచన: 4–18 సంవత్సరాల వయస్సు గల పిల్లలు తల్లిదండ్రులు లేదా సంరక్షకుల మార్గదర్శకత్వంలో వీటిని ఉపయోగించాలి.',
    guideline3:
      'ప్రత్యేక ఆరోగ్య పరిస్థితులు: గర్భధారణ, మధుమేహం, కిడ్నీ సమస్యలు, రక్తహీనత లేదా అలెర్జీలు ఉన్నవారు అర్హత కలిగిన వైద్యులు లేదా డైటీషియన్ సలహా తీసుకోవాలి.',
  },
};
