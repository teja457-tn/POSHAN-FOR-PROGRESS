import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Search,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { INDIAN_FOODS } from '../data/indianFoods';
import { Translations } from '../data/translations';
import {
  FoodLogEntry,
  HealthContext,
  Language,
  MealCategory,
  NutrientValues,
  ScannedFoodResult,
} from '../types/nutrition';
import { calculateNutrientsForGrams, scaleNutrients } from '../utils/nutritionCalculator';
import { SAMPLE_DEMO_SCANS } from '../utils/sampleWeekData';

interface AiFoodScannerProps {
  selectedDate: string;
  language: Language;
  t: Translations;
  onConfirmAdd: (entry: Omit<FoodLogEntry, 'id' | 'addedAt'>) => void;
}

const MEAL_OPTIONS: MealCategory[] = [
  'breakfast',
  'morning-snacks',
  'lunch',
  'evening-snacks',
  'dinner',
];

const HEALTH_CONTEXT_OPTIONS: Array<{
  id: HealthContext;
  labelEn: string;
  labelTe: string;
}> = [
  { id: 'none', labelEn: 'None', labelTe: 'ఏదీ లేదు' },
  { id: 'heart', labelEn: 'Heart', labelTe: 'గుండె ఆరోగ్యం' },
  { id: 'nutrition', labelEn: 'Nutrition', labelTe: 'పోషకాహారం' },
  { id: 'pcos', labelEn: 'PCOD/PCOS', labelTe: 'PCOD/PCOS' },
];

export const AiFoodScanner: React.FC<AiFoodScannerProps> = ({
  selectedDate,
  language,
  t,
  onConfirmAdd,
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [description, setDescription] = useState('');
  const [healthContext, setHealthContext] = useState<HealthContext>('nutrition');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  // Draft waiting for explicit user confirmation (never auto-logged!)
  const [scannedResult, setScannedResult] = useState<ScannedFoodResult | null>(null);
  const [servingMultiplier, setServingMultiplier] = useState<number>(1);
  const [mealCategory, setMealCategory] = useState<MealCategory>('lunch');
  const [justLoggedNotice, setJustLoggedNotice] = useState<string | null>(null);

  const compressImageToJpeg = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read selected image.'));
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          reject(new Error('Invalid image file.'));
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(reader.result as string);
        img.onload = () => {
          const maxDim = 768;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(reader.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.76));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setBackendUnavailable(false);
    setJustLoggedNotice(null);
    try {
      const compressedDataUrl = await compressImageToJpeg(file);
      setImageMimeType('image/jpeg');
      setImagePreview(compressedDataUrl);
    } catch {
      setErrorMsg(
        language === 'te'
          ? 'చిత్రాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది. మరో ఫోటో ప్రయత్నించండి.'
          : 'Could not process that image file. Please try another photo.'
      );
    }
  };

  const clearPhoto = () => {
    setImagePreview(null);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const handleLocalDatabaseLookup = () => {
    const q = description.trim().toLowerCase();
    const matched = INDIAN_FOODS.find(
      (f) =>
        f.nameEn.toLowerCase().includes(q) ||
        f.nameTe.toLowerCase().includes(q) ||
        q.split(/\s+/).some((word) => word.length >= 3 && f.nameEn.toLowerCase().includes(word))
    );
    const chosen = matched ?? INDIAN_FOODS[0];
    const srv = chosen.servings[0];
    const grams = Math.round(srv.gramsPerUnit * srv.defaultQuantity);
    const nuts = calculateNutrientsForGrams(chosen.per100g, grams);

    setErrorMsg(null);
    setBackendUnavailable(false);
    setScannedResult({
      foodName: chosen.nameEn,
      foodNameTe: chosen.nameTe,
      estimatedGrams: grams,
      servingLabel: `${srv.defaultQuantity} ${srv.labelEn}`,
      isVegetarian: chosen.isVegetarian,
      category: chosen.category,
      ...nuts,
      confidenceNote:
        'Local IFCT Indian Food Database Reference (used because live AI route was unavailable in this browser session).',
      nutritionSummaryEn: chosen.benefitEn,
      nutritionSummaryTe: chosen.benefitTe,
      previewImageUrl: imagePreview || chosen.imageUrl,
      isDemoScan: true,
    });
    setServingMultiplier(1);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview && !description.trim()) {
      setErrorMsg(
        language === 'te'
          ? 'దయచేసి కెమెరా/గ్యాలరీ నుండి ఫోటో ఎంచుకోండి లేదా ఆహారం పేరు రాయండి.'
          : 'Please capture/select a meal photo or type the food name to analyze.'
      );
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    setBackendUnavailable(false);
    setJustLoggedNotice(null);

    try {
      const response = await fetch('/api/scan-food', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          imageBase64: imagePreview || undefined,
          mimeType: imagePreview ? imageMimeType : undefined,
          description: description.trim() || undefined,
          healthContext,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const rawText = await response.text();

      if (!contentType.includes('application/json')) {
        setBackendUnavailable(true);
        if (response.redirected) {
          throw new Error(
            language === 'te'
              ? 'ఈ ప్రివ్యూ సెషన్‌లో లైవ్ AI సర్వర్‌కు లాగిన్ అవసరం. దయచేసి యాప్‌ను కొత్త ట్యాబ్‌లో తెరవండి లేదా దిగువ నమూనా / లోకల్ IFCT డేటాను ఉపయోగించండి.'
              : 'Live AI scanner requires opening this app in a full browser tab (preview iframe session redirected). You can use the Local IFCT Lookup or Quick Demo Meal Samples below.'
          );
        }
        throw new Error(
          language === 'te'
            ? 'లైవ్ AI సర్వర్ ఈ ప్రివ్యూలో అందుబాటులో లేదు. దిగువ ఉన్న లోకల్ IFCT పోలిక లేదా నమూనా భోజనాలను ఉపయోగించండి.'
            : 'Live AI backend endpoint returned HTML instead of JSON in this preview host. Use Local IFCT Food Lookup or the Quick Demo Meal Samples below.'
        );
      }

      let data: { result?: ScannedFoodResult; error?: string; code?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          language === 'te'
            ? `AI స్కానర్ సర్వర్ నుండి చెల్లని సమాధానం వచ్చింది (HTTP ${response.status}).`
            : `AI scanner returned invalid JSON (HTTP ${response.status}). Please retry.`
        );
      }

      if (!response.ok) {
        if (response.status === 429 || data.code === 'QUOTA_EXCEEDED') {
          throw new Error(
            language === 'te'
              ? 'ఉచిత AI స్కాన్ రోజువారీ పరిమితి ముగిసింది. Settings > Secrets లో బిల్లింగ్ API కీని ఎంచుకోండి లేదా దిగువ ఉన్న నమూనా భోజనాలను ప్రయత్నించండి.'
              : data.error || 'Daily AI scan quota exceeded.'
          );
        }
        if (response.status === 503 || data.code === 'MODEL_BUSY') {
          throw new Error(
            language === 'te'
              ? 'AI ఫోటో స్కానర్ ప్రస్తుతం రద్దీగా ఉంది. చిట్కా: ఆహారం పేరు (ఉదా: "2 రాగి దోసెలు") కూడా రాసి Analyze Food నొక్కండి లేదా కొన్ని సెకన్లలో మళ్లీ ప్రయత్నించండి.'
              : data.error || 'AI food scanner is temporarily busy. Please try again shortly.'
          );
        }
        if (data.code === 'INVALID_API_KEY' || data.code === 'MISSING_API_KEY') {
          throw new Error(
            language === 'te'
              ? 'Gemini API కీ చెల్లుబాటు కావడం లేదు. దయచేసి Settings > Secrets లో తనిఖీ చేయండి.'
              : data.error || 'Gemini API key is missing or invalid.'
          );
        }
        throw new Error(data.error || 'Failed to analyze food image.');
      }

      if (!data.result) {
        throw new Error('Empty nutrition analysis received.');
      }

      setScannedResult({
        ...data.result,
        previewImageUrl: imagePreview || undefined,
        isDemoScan: false,
      });
      setServingMultiplier(1);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach AI Food Scanner service.';
      setErrorMsg(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoadDemoScan = (sample: ScannedFoodResult) => {
    setErrorMsg(null);
    setJustLoggedNotice(null);
    setScannedResult(sample);
    setServingMultiplier(1);
  };

  const adjustedNutrients: NutrientValues | null = useMemo(() => {
    if (!scannedResult) return null;
    const base: NutrientValues = {
      calories: scannedResult.calories,
      protein: scannedResult.protein,
      carbs: scannedResult.carbs,
      fat: scannedResult.fat,
      fiber: scannedResult.fiber,
      addedSugar: scannedResult.addedSugar,
      iron: scannedResult.iron,
      calcium: scannedResult.calcium,
      vitaminA: scannedResult.vitaminA,
      vitaminB12: scannedResult.vitaminB12,
      vitaminC: scannedResult.vitaminC,
      vitaminD: scannedResult.vitaminD,
      vitaminE: scannedResult.vitaminE,
    };
    return scaleNutrients(base, servingMultiplier);
  }, [scannedResult, servingMultiplier]);

  const handleConfirm = () => {
    if (!scannedResult || !adjustedNutrients) return;

    const gramsTotal = Math.round(scannedResult.estimatedGrams * servingMultiplier);
    onConfirmAdd({
      date: selectedDate,
      meal: mealCategory,
      foodId: `scan-${Date.now()}`,
      foodNameEn: scannedResult.foodName,
      foodNameTe: scannedResult.foodNameTe || scannedResult.foodName,
      unit: 'grams',
      quantity: gramsTotal,
      gramsTotal,
      nutrients: adjustedNutrients,
      source: 'ai-scanner',
      imageUrl: scannedResult.previewImageUrl,
      isVegetarian: scannedResult.isVegetarian,
    });

    const addedLabel =
      language === 'te' ? scannedResult.foodNameTe : scannedResult.foodName;
    setJustLoggedNotice(
      language === 'te'
        ? `"${addedLabel}" మీ రోజువారీ లాగ్‌లో జోడించబడింది.`
        : `"${addedLabel}" confirmed and added to ${t.meals[mealCategory]}.`
    );
    setScannedResult(null);
    clearPhoto();
    setDescription('');
  };

  return (
    <section id="scanner-section" className="space-y-4">
      <div className="bg-white border border-[#E4E6DF] rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EEF0EA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1A2E22]">
              {language === 'te' ? 'స్మార్ట్ ఫుడ్ స్కానర్' : 'Smart Food Scanner'}
            </h2>
            <p className="text-xs sm:text-sm text-[#4B594F] mt-0.5">
              {t.scannerSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-start">
          {/* Left: Capture / Select / Demo Samples / Health Context / Analyze */}
          <form onSubmit={handleAnalyze} className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl border border-[#E4E6DF] bg-[#FBFBF7] p-4 sm:p-5 space-y-4">
              <h3 className="text-base font-bold text-[#1A2E22]">
                {language === 'te'
                  ? 'ఆహార ఫోటో తీయండి లేదా ఎంచుకోండి'
                  : 'Capture or Select Food Photo'}
              </h3>

              {/* Camera & Gallery side-by-side buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="h-12 px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#168A45] hover:bg-[#13743A] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'te' ? 'కెమెరా' : 'Camera'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="h-12 px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F3F5EF] text-[#1A2E22] border border-[#DCE0D5] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#168A45]" aria-hidden="true" />
                  <span>{language === 'te' ? 'గ్యాలరీ' : 'Gallery'}</span>
                </button>
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Capture food photo with camera"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Select food photo from gallery"
              />

              {imagePreview && (
                <div className="relative rounded-xl overflow-hidden border border-[#DCE0D5] bg-white">
                  <img
                    src={imagePreview}
                    alt="Selected meal preview"
                    className="w-full max-h-52 object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Remove selected photo"
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Meal description input for text or photo+text accuracy */}
              <div>
                <label
                  htmlFor="smart-scanner-desc"
                  className="block text-xs font-medium text-[#4B594F] mb-1.5"
                >
                  {language === 'te'
                    ? 'ఆహారం పేరు లేదా వివరణ (ఫోటోతో లేదా లేకుండా):'
                    : 'Meal name or portion details (works with or without photo):'}
                </label>
                <input
                  id="smart-scanner-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    language === 'te'
                      ? 'ఉదా: 2 రాగి దోసెలు, కొబ్బరి చట్నీ'
                      : 'e.g., 2 Ragi dosas with chutney, or 1 bowl dal rice'
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE0D5] bg-white text-sm text-[#1A2E22] focus:outline-none focus:ring-2 focus:ring-[#168A45]"
                />
              </div>

              {/* Quick Demo Meal Samples */}
              <div>
                <p className="text-xs font-medium text-[#4B594F] mb-2">
                  {language === 'te'
                    ? 'లేదా నమూనా భోజనాన్ని ఎంచుకోండి:'
                    : 'Or pick a quick demo meal sample:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_DEMO_SCANS.map((sample) => (
                    <button
                      key={sample.foodName}
                      type="button"
                      onClick={() => handleLoadDemoScan(sample)}
                      className="px-3 py-1.5 rounded-xl border border-[#DCE0D5] bg-white hover:border-[#168A45] hover:bg-emerald-50/40 text-xs font-medium text-[#1A2E22] transition-colors cursor-pointer"
                    >
                      {language === 'te' ? sample.foodNameTe : sample.foodName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Health Context */}
              <div>
                <p className="text-xs font-medium text-[#4B594F] mb-2">
                  {language === 'te'
                    ? 'ఐచ్ఛిక ఆరోగ్య సందర్భం:'
                    : 'Optional Health Context:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {HEALTH_CONTEXT_OPTIONS.map((ctx) => {
                    const active = healthContext === ctx.id;
                    return (
                      <button
                        key={ctx.id}
                        type="button"
                        onClick={() => setHealthContext(ctx.id)}
                        className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#168A45] text-white border-[#168A45]'
                            : 'bg-white text-[#1A2E22] border-[#DCE0D5] hover:bg-[#F3F5EF]'
                        }`}
                      >
                        {language === 'te' ? ctx.labelTe : ctx.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                  {backendUnavailable && (
                    <button
                      type="button"
                      onClick={handleLocalDatabaseLookup}
                      className="ml-6 px-3 py-1.5 rounded-lg bg-white border border-red-300 text-red-900 font-semibold hover:bg-red-100/60 transition-colors cursor-pointer"
                    >
                      {language === 'te'
                        ? 'లోకల్ IFCT ఆహార డేటాబేస్ నుండి ఫలితం చూడండి'
                        : 'Use Local IFCT Food Database Match'}
                    </button>
                  )}
                </div>
              )}

              {justLoggedNotice && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-900"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#168A45]" aria-hidden="true" />
                  <span>{justLoggedNotice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#168A45] hover:bg-[#13743A] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{t.scannerAnalyzing}</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>{t.scannerAnalyzeBtn}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right: Accurate Nutrition Result & Confirmation Panel */}
          <div className="lg:col-span-6">
            {!scannedResult || !adjustedNutrients ? (
              <div className="rounded-2xl border border-[#E4E6DF] bg-[#FBFBF7] p-8 text-center">
                <Camera className="w-8 h-8 text-[#6E7C71] mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-base font-bold text-[#1A2E22]">
                  {language === 'te'
                    ? 'ఆహార విశ్లేషణ ఫలితం ఇక్కడ కనిపిస్తుంది'
                    : 'Food Analysis Result'}
                </h3>
                <p className="text-sm text-[#4B594F] mt-1 max-w-sm mx-auto">
                  {t.scannerConfirmBanner}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#168A45]/40 bg-emerald-50/30 p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {scannedResult.previewImageUrl && (
                      <img
                        src={scannedResult.previewImageUrl}
                        alt={scannedResult.foodName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover border border-[#DCE0D5] shrink-0"
                      />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-[#1B4D36]">
                        {scannedResult.isDemoScan
                          ? t.scannerSampleTag
                          : language === 'te'
                          ? 'AI పోషకాహార విశ్లేషణ — నిర్ధారించండి'
                          : 'AI Nutrition Analysis — Confirm to Log'}
                      </div>
                      <h3 className="text-lg font-bold text-[#1A2E22] mt-0.5">
                        {language === 'te' ? scannedResult.foodNameTe : scannedResult.foodName}
                      </h3>
                      <p className="text-xs text-[#4B594F] mt-0.5">
                        {scannedResult.servingLabel} ·{' '}
                        {scannedResult.isVegetarian ? t.vegetarian : t.nonVegetarian}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScannedResult(null)}
                    aria-label={t.scannerDiscardBtn}
                    className="p-2 rounded-lg text-[#4B594F] hover:bg-white cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2 text-xs text-[#1A2E22] bg-white border border-[#E4E6DF] rounded-xl p-3.5">
                  <p className="leading-relaxed">
                    {language === 'te'
                      ? scannedResult.nutritionSummaryTe
                      : scannedResult.nutritionSummaryEn}
                  </p>
                  {(scannedResult.healthContextNoteEn || scannedResult.healthContextNoteTe) && (
                    <p className="pt-2 border-t border-[#EEF0EA] text-[#1B4D36] font-medium leading-relaxed">
                      {language === 'te'
                        ? scannedResult.healthContextNoteTe
                        : scannedResult.healthContextNoteEn}
                    </p>
                  )}
                  <p className="text-[11px] text-[#5F6D62]">{scannedResult.confidenceNote}</p>
                </div>

                {/* Portion & Meal Category Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      className="block text-xs font-medium text-[#4B594F] mb-1.5"
                      htmlFor="scan-portion-mult"
                    >
                      {t.quantityLabel} ({Math.round(scannedResult.estimatedGrams * servingMultiplier)}g)
                    </label>
                    <select
                      id="scan-portion-mult"
                      value={servingMultiplier}
                      onChange={(e) => setServingMultiplier(Number(e.target.value))}
                      className="w-full h-11 px-3 rounded-xl border border-[#DCE0D5] bg-white text-sm font-mono tabular-nums text-[#1A2E22]"
                    >
                      <option value={0.5}>0.5x ({language === 'te' ? 'సగం వడ్డన' : 'Half portion'})</option>
                      <option value={1}>1.0x ({language === 'te' ? 'సాధారణ వడ్డన' : 'Standard serving'})</option>
                      <option value={1.5}>1.5x ({language === 'te' ? 'ఒకటిన్నర వడ్డన' : '1.5 servings'})</option>
                      <option value={2}>2.0x ({language === 'te' ? 'రెండు వడ్డనలు' : 'Double serving'})</option>
                    </select>
                  </div>

                  <div>
                    <label
                      className="block text-xs font-medium text-[#4B594F] mb-1.5"
                      htmlFor="scan-meal"
                    >
                      {t.mealLabel}
                    </label>
                    <select
                      id="scan-meal"
                      value={mealCategory}
                      onChange={(e) => setMealCategory(e.target.value as MealCategory)}
                      className="w-full h-11 px-3 rounded-xl border border-[#DCE0D5] bg-white text-sm text-[#1A2E22]"
                    >
                      {MEAL_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {t.meals[m]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Complete Nutrient Grid (Calories, Macros, Minerals, Vitamins) */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 bg-white border border-[#E4E6DF] rounded-xl p-3">
                  {[
                    { label: language === 'te' ? 'కేలరీలు' : 'Calories', val: `${adjustedNutrients.calories} kcal` },
                    { label: language === 'te' ? 'ప్రోటీన్' : 'Protein', val: `${adjustedNutrients.protein} g` },
                    { label: language === 'te' ? 'పిండి' : 'Carbs', val: `${adjustedNutrients.carbs} g` },
                    { label: language === 'te' ? 'కొవ్వు' : 'Fat', val: `${adjustedNutrients.fat} g` },
                    { label: language === 'te' ? 'పీచు' : 'Fiber', val: `${adjustedNutrients.fiber} g` },
                    { label: language === 'te' ? 'అదనపు చక్కెర' : 'Added Sugar', val: `${adjustedNutrients.addedSugar} g` },
                    { label: language === 'te' ? 'ఇనుము' : 'Iron', val: `${adjustedNutrients.iron} mg` },
                    { label: language === 'te' ? 'కాల్షియం' : 'Calcium', val: `${adjustedNutrients.calcium} mg` },
                    { label: 'Vit A', val: `${adjustedNutrients.vitaminA} µg` },
                    { label: 'Vit B12', val: `${adjustedNutrients.vitaminB12} µg` },
                    { label: 'Vit C', val: `${adjustedNutrients.vitaminC} mg` },
                    { label: 'Vit D', val: `${adjustedNutrients.vitaminD} IU` },
                  ].map((metric) => (
                    <div key={metric.label} className="p-2 rounded-lg bg-[#FBFBF7]">
                      <div className="text-[11px] text-[#5F6D62]">{metric.label}</div>
                      <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1A2E22] mt-0.5">
                        {metric.val}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#168A45] hover:bg-[#13743A] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{t.scannerConfirmAddBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScannedResult(null)}
                    className="h-11 px-4 rounded-xl border border-[#DCE0D5] bg-white hover:bg-[#F3F5EF] text-[#1A2E22] text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t.scannerDiscardBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Health Disclaimer card matching screenshot */}
        <div className="mt-5 rounded-2xl border border-[#E4E6DF] bg-[#F5F5F0] p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-[#4B594F] leading-relaxed">
            <div className="font-bold text-[#1A2E22] mb-0.5">
              {language === 'te' ? 'ఆరోగ్య ప్రకటన' : 'Health Disclaimer'}
            </div>
            <p>
              {language === 'te'
                ? 'పోషణ్ ఫర్ ప్రోగ్రెస్ సాధారణ పోషకాహార అవగాహన మరియు విద్యాపరమైన సమాచారాన్ని మాత్రమే అందిస్తుంది. ఇది అర్హత కలిగిన వైద్యులు లేదా డైటీషియన్ సలహాకు ప్రత్యామ్నాయం కాదు.'
                : 'Poshan for Progress provides general nutrition awareness and educational information. It is not a substitute for medical diagnosis, treatment, or personalized dietary advice from a qualified doctor or registered dietitian.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
