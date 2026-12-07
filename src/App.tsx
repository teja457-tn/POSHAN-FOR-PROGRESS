import { useEffect, useMemo, useState } from 'react';
import {
  Leaf,
  Menu,
  X,
  Camera,
  ArrowRight,
  Volume2,
  VolumeX,
  Home,
  BarChart3,
  Heart,
  LayoutGrid,
  Utensils,
  FileText,
  User,
  ShieldAlert,
  ChevronRight,
  Globe,
  Type,
} from 'lucide-react';
import { AccessibilityControls } from './components/AccessibilityControls';
import { AiFoodScanner } from './components/AiFoodScanner';
import { FoodEntryPanel } from './components/FoodEntryPanel';
import { HealthGuidelines } from './components/HealthGuidelines';
import { NutritionDashboard } from './components/NutritionDashboard';
import { ProfileSetup } from './components/ProfileSetup';
import { RecommendationsPanel } from './components/RecommendationsPanel';
import { ReportsView } from './components/ReportsView';
import { calculateICMRRequirements } from './data/icmrGuidelines';
import { TRANSLATIONS } from './data/translations';
import { FoodLogEntry, Language, UserProfile } from './types/nutrition';
import {
  generatePersonalizedRecommendations,
  summarizeDailyNutrition,
} from './utils/nutritionCalculator';
import {
  SAMPLE_PROFILES,
  buildSampleWeekEntries,
  formatDateISO,
  getLast7Dates,
} from './utils/sampleWeekData';

const STORAGE_KEY_PROFILE = 'poshan_profile_v1';
const STORAGE_KEY_LOGS = 'poshan_logs_v1';
const STORAGE_KEY_LANG = 'poshan_lang_v1';

type AppView =
  | 'home'
  | 'nutrition'
  | 'scan'
  | 'health'
  | 'food-entry'
  | 'reports'
  | 'profile'
  | 'guidelines';

export default function App() {
  const availableDates = useMemo(() => getLast7Dates(), []);
  const todayISO = availableDates[availableDates.length - 1] ?? formatDateISO(new Date());

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      return saved === 'te' ? 'te' : 'en';
    } catch {
      return 'en';
    }
  });

  const [largeText, setLargeText] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [heroSpeaking, setHeroSpeaking] = useState(false);

  const activeBottomTab: 'home' | 'nutrition' | 'scan' | 'health' | 'more' =
    activeView === 'home' ||
    activeView === 'nutrition' ||
    activeView === 'scan' ||
    activeView === 'health'
      ? activeView
      : 'more';

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
      if (saved) return JSON.parse(saved) as UserProfile;
    } catch {
      // ignore storage error
    }
    return SAMPLE_PROFILES[1];
  });

  const [foodEntries, setFoodEntries] = useState<FoodLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOGS);
      if (saved) {
        const parsed = JSON.parse(saved) as FoodLogEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return buildSampleWeekEntries(SAMPLE_PROFILES[1].dietaryPreference);
  });

  const [selectedDate, setSelectedDate] = useState<string>(todayISO);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(foodEntries));
    } catch {
      // ignore
    }
  }, [foodEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add('text-scale-large');
    } else {
      root.classList.remove('text-scale-large');
    }
  }, [largeText]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moreMenuOpen]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const t = TRANSLATIONS[language];

  const requirements = useMemo(
    () => calculateICMRRequirements(profile),
    [profile]
  );

  const selectedDayEntries = useMemo(
    () => foodEntries.filter((e) => e.date === selectedDate),
    [foodEntries, selectedDate]
  );

  const selectedDaySummary = useMemo(() => {
    const hasSample = selectedDayEntries.some((e) => e.source === 'sample-demo');
    return summarizeDailyNutrition(
      selectedDayEntries,
      requirements.targets,
      selectedDate,
      hasSample
    );
  }, [selectedDayEntries, requirements.targets, selectedDate]);

  const weeklySummaries = useMemo(() => {
    return availableDates.map((date) => {
      const dayEntries = foodEntries.filter((e) => e.date === date);
      const isSample = dayEntries.some((e) => e.source === 'sample-demo');
      return {
        date,
        isSample,
        summary: summarizeDailyNutrition(dayEntries, requirements.targets, date, isSample),
      };
    });
  }, [availableDates, foodEntries, requirements.targets]);

  const recommendations = useMemo(
    () => generatePersonalizedRecommendations(selectedDaySummary, profile.dietaryPreference),
    [selectedDaySummary, profile.dietaryPreference]
  );

  const handleAddEntry = (entry: Omit<FoodLogEntry, 'id' | 'addedAt'>) => {
    const newEntry: FoodLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      addedAt: new Date().toISOString(),
    };
    setFoodEntries((prev) => [...prev, newEntry]);
  };

  const handleUpdateEntry = (id: string, updates: Partial<FoodLogEntry>) => {
    setFoodEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDeleteEntry = (id: string) => {
    setFoodEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetSampleData = () => {
    setFoodEntries(buildSampleWeekEntries(profile.dietaryPreference));
    setSelectedDate(todayISO);
  };

  const openView = (view: AppView) => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleHeroReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (heroSpeaking) {
      window.speechSynthesis.cancel();
      setHeroSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();

    const cal = selectedDaySummary.progress.calories;
    const prot = selectedDaySummary.progress.protein;
    const iron = selectedDaySummary.progress.iron;
    const calc = selectedDaySummary.progress.calcium;

    const textToSpeak =
      language === 'te'
        ? `${t.heroHeading} ${t.heroSubheading} ${profile.name} కోసం నేటి పోషణ: కేలరీలు ${cal.actual} / ${cal.target}, ప్రోటీన్ ${prot.actual} గ్రాములు, ఇనుము ${iron.actual} మిల్లీగ్రాములు, కాల్షియం ${calc.actual} మిల్లీగ్రాములు.`
        : `${t.heroHeading} ${t.heroSubheading} Today's nutrition for ${profile.name}: ${cal.actual} of ${cal.target} calories, ${prot.actual} grams protein, ${iron.actual} milligrams iron, and ${calc.actual} milligrams calcium.`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setHeroSpeaking(false);
    utterance.onerror = () => setHeroSpeaking(false);
    setHeroSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const navItems: Array<{ view: AppView; label: string }> = [
    { view: 'home', label: language === 'te' ? 'హోమ్' : 'Home' },
    { view: 'nutrition', label: t.navDashboard },
    { view: 'food-entry', label: t.navFoodLog },
    { view: 'scan', label: t.navScanner },
    { view: 'health', label: language === 'te' ? 'ఆరోగ్యం' : 'Health' },
    { view: 'reports', label: t.navReports },
    { view: 'profile', label: t.navProfile },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF7] text-[#1A2E22]">
      {/* Header matching Poshan for Progress botanical serif style */}
      <header className="sticky top-0 z-30 bg-[#FBFBF7]/95 backdrop-blur-xs border-b border-[#E4E6DF]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Brand Zone: Leaf Mark + Editorial Serif Title */}
          <button
            type="button"
            onClick={() => openView('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            <span className="w-9 h-9 rounded-xl bg-[#1B4D36] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <span className="font-editorial text-lg sm:text-xl font-bold tracking-tight text-[#1A2E22]">
              {t.brandTitle}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#4B594F]">
            {navItems.map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => openView(item.view)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#1B4D36] font-bold underline decoration-2 underline-offset-8'
                      : 'hover:text-[#1B4D36]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language Segmented Switch + Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-0.5 bg-white border border-[#DCE0D5] rounded-xl"
              role="group"
              aria-label={t.languageLabel}
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#1B4D36] text-white'
                    : 'text-[#4B594F] hover:text-[#1A2E22]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('te')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'te'
                    ? 'bg-[#1B4D36] text-white'
                    : 'text-[#4B594F] hover:text-[#1A2E22]'
                }`}
              >
                తెలుగు
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#DCE0D5] bg-white text-[#1A2E22] hover:bg-[#F3F5EF] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <nav className="lg:hidden border-t border-[#E4E6DF] bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => openView(item.view)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 text-[#1B4D36] font-bold'
                      : 'font-medium text-[#1A2E22] hover:bg-[#F3F5EF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main
        id="top"
        className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6"
      >
        {activeView === 'home' && (
          <>
            {/* Botanical Editorial Hero Section matching attached screenshot */}
            <section
              id="hero-section"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-4">
                  <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#1A2E22] leading-[1.08] tracking-tight">
                    {t.heroHeading}
                  </h1>
                  <p className="text-base sm:text-lg text-[#4B594F] max-w-xl leading-relaxed">
                    {t.heroSubheading}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openView('scan')}
                    className="h-12 px-6 inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#1B4D36] hover:bg-[#133827] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Camera className="w-4.5 h-4.5" aria-hidden="true" />
                    <span>
                      {language === 'te' ? 'మీ ఆహారాన్ని స్కాన్ చేయండి' : 'Scan Your Food'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openView('food-entry')}
                    className="h-12 px-6 inline-flex items-center justify-center gap-2.5 rounded-xl bg-white hover:bg-[#F3F5EF] text-[#1A2E22] border border-[#DCE0D5] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.primaryCtaLogFood}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleHeroReadAloud}
                    className={`h-10 px-4 inline-flex items-center gap-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      heroSpeaking
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-[#1A2E22] border-[#DCE0D5] hover:bg-[#F3F5EF]'
                    }`}
                  >
                    {heroSpeaking ? (
                      <>
                        <VolumeX className="w-4 h-4" aria-hidden="true" />
                        <span>{t.voiceStop}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-[#1B4D36]" aria-hidden="true" />
                        <span>{t.voiceReadSummary}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right: Warm Indian Whole-Food Table Visual + Daily Tracker Live Strip */}
              <div className="lg:col-span-6 space-y-4">
                <div className="overflow-hidden rounded-2xl border border-[#E4E6DF] bg-white">
                  <img
                    src="/src/assets/images/food_dal_rice_thali_1796323747711.jpg"
                    alt={
                      language === 'te'
                        ? 'సంపూర్ణ భారతీయ పోషకాహార భోజనం - అన్నం, పప్పు, పాలకూర'
                        : 'Balanced Indian meal with steamed rice, dal, spinach, and fresh lime water'
                    }
                    referrerPolicy="no-referrer"
                    className="w-full h-64 sm:h-80 lg:h-[340px] object-cover"
                  />
                </div>

                {/* Compact Daily Tracker Snapshot Strip */}
                <div className="bg-white border border-[#E4E6DF] rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF0EA] text-xs">
                    <span className="font-semibold text-[#1B4D36]">
                      {t.featureSubtitle}
                    </span>
                    <span className="text-[#4B594F] tabular-nums">
                      {profile.name} ·{' '}
                      {language === 'te'
                        ? requirements.ageCategoryLabelTe
                        : requirements.ageCategoryLabelEn}{' '}
                      ({profile.age} {t.ageUnit})
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <div className="text-[11px] text-[#5F6D62]">
                        {language === 'te' ? 'కేలరీలు' : 'Calories'}
                      </div>
                      <div className="text-base font-bold font-mono tabular-nums text-[#1A2E22] mt-0.5">
                        {selectedDaySummary.totals.calories}
                        <span className="text-[11px] font-normal text-[#5F6D62]">
                          /{requirements.targets.calories}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5F6D62]">
                        {language === 'te' ? 'ప్రోటీన్' : 'Protein'}
                      </div>
                      <div className="text-base font-bold font-mono tabular-nums text-[#1A2E22] mt-0.5">
                        {selectedDaySummary.totals.protein}g
                        <span className="text-[11px] font-normal text-[#5F6D62]">
                          /{requirements.targets.protein}g
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5F6D62]">
                        {language === 'te' ? 'ఇనుము' : 'Iron'}
                      </div>
                      <div className="text-base font-bold font-mono tabular-nums text-[#1A2E22] mt-0.5">
                        {selectedDaySummary.totals.iron}mg
                        <span className="text-[11px] font-normal text-[#5F6D62]">
                          /{requirements.targets.iron}mg
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5F6D62]">
                        {language === 'te' ? 'కాల్షియం' : 'Calcium'}
                      </div>
                      <div className="text-base font-bold font-mono tabular-nums text-[#1A2E22] mt-0.5">
                        {selectedDaySummary.totals.calcium}mg
                        <span className="text-[11px] font-normal text-[#5F6D62]">
                          /{requirements.targets.calcium}mg
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#EEF0EA] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openView('nutrition')}
                      className="text-xs font-semibold text-[#168A45] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>
                        {language === 'te'
                          ? 'పూర్తి పోషణ డ్యాష్‌బోర్డ్ తెరవండి'
                          : 'Open Full Nutrition Dashboard'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openView('profile')}
                      className="text-xs font-medium text-[#4B594F] hover:text-[#1A2E22] cursor-pointer"
                    >
                      {language === 'te' ? 'ప్రొఫైల్ మార్చండి' : 'Edit Profile'}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'nutrition' && (
          <>
            <AccessibilityControls
              language={language}
              largeText={largeText}
              profile={profile}
              requirements={requirements}
              summary={selectedDaySummary}
              selectedDate={selectedDate}
              availableDates={availableDates}
              t={t}
              onToggleLargeText={() => setLargeText((v) => !v)}
              onSelectDate={setSelectedDate}
              onResetSampleData={handleResetSampleData}
            />
            <NutritionDashboard
              summary={selectedDaySummary}
              weeklySummaries={weeklySummaries}
              selectedDate={selectedDate}
              language={language}
              t={t}
              onSelectDate={setSelectedDate}
            />
          </>
        )}

        {activeView === 'food-entry' && (
          <>
            <AccessibilityControls
              language={language}
              largeText={largeText}
              profile={profile}
              requirements={requirements}
              summary={selectedDaySummary}
              selectedDate={selectedDate}
              availableDates={availableDates}
              t={t}
              onToggleLargeText={() => setLargeText((v) => !v)}
              onSelectDate={setSelectedDate}
              onResetSampleData={handleResetSampleData}
            />
            <FoodEntryPanel
              entries={selectedDayEntries}
              selectedDate={selectedDate}
              dietaryPreference={profile.dietaryPreference}
              language={language}
              t={t}
              onAddEntry={handleAddEntry}
              onUpdateEntry={handleUpdateEntry}
              onDeleteEntry={handleDeleteEntry}
              onOpenScanner={() => openView('scan')}
            />
          </>
        )}

        {activeView === 'scan' && (
          <AiFoodScanner
            selectedDate={selectedDate}
            language={language}
            t={t}
            onConfirmAdd={handleAddEntry}
          />
        )}

        {activeView === 'health' && (
          <>
            <RecommendationsPanel
              recommendations={recommendations}
              selectedDate={selectedDate}
              language={language}
              t={t}
              onQuickAdd={handleAddEntry}
            />
            <HealthGuidelines t={t} />
          </>
        )}

        {activeView === 'reports' && (
          <>
            <AccessibilityControls
              language={language}
              largeText={largeText}
              profile={profile}
              requirements={requirements}
              summary={selectedDaySummary}
              selectedDate={selectedDate}
              availableDates={availableDates}
              t={t}
              onToggleLargeText={() => setLargeText((v) => !v)}
              onSelectDate={setSelectedDate}
              onResetSampleData={handleResetSampleData}
            />
            <ReportsView
              profile={profile}
              requirements={requirements}
              todaySummary={selectedDaySummary}
              weeklySummaries={weeklySummaries}
              allEntries={foodEntries}
              selectedDate={selectedDate}
              language={language}
              t={t}
              onSelectDate={setSelectedDate}
            />
          </>
        )}

        {activeView === 'profile' && (
          <ProfileSetup
            profile={profile}
            requirements={requirements}
            language={language}
            t={t}
            onChangeProfile={setProfile}
          />
        )}

        {activeView === 'guidelines' && <HealthGuidelines t={t} />}
      </main>

      <footer className="border-t border-[#E4E6DF] bg-white mt-8 mb-20 md:mb-0 no-print">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5F6D62]">
          <span>
            {t.brandTitle} · {t.featureSubtitle}
          </span>
          <span>
            {language === 'te'
              ? 'ICMR-NIN భారతీయ పోషకాహార సూచనల ఆధారంగా విద్యాపరమైన డ్యాష్‌బోర్డ్'
              : 'Nutritional education grounded in ICMR-NIN Indian Dietary Reference Values'}
          </span>
        </div>
      </footer>

      {/* Mobile "More" Bottom Sheet */}
      {moreMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end no-print"
          role="dialog"
          aria-modal="true"
          aria-label={language === 'te' ? 'మరిన్ని విభాగాలు' : 'More sections'}
        >
          <button
            type="button"
            aria-label={language === 'te' ? 'మెనూ మూసివేయండి' : 'Close menu'}
            onClick={() => setMoreMenuOpen(false)}
            className="flex-1 bg-slate-900/35 backdrop-blur-[1px] cursor-pointer"
          />
          <div className="bg-white rounded-t-3xl border-t border-[#E4E6DF] shadow-2xl px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-1 rounded-full bg-[#DCE0D5] mx-auto" />
            </div>

            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="text-sm font-bold text-[#1A2E22]">
                  {language === 'te' ? 'మరిన్ని సాధనాలు & సెట్టింగ్‌లు' : 'More Tools & Sections'}
                </h2>
                <p className="text-xs text-[#5F6D62]">
                  {profile.name} ·{' '}
                  {language === 'te'
                    ? requirements.ageCategoryLabelTe
                    : requirements.ageCategoryLabelEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(false)}
                aria-label={language === 'te' ? 'మూసివేయండి' : 'Close'}
                className="w-8 h-8 rounded-full bg-[#F3F5EF] text-[#1A2E22] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#EEF0EA] rounded-2xl border border-[#E4E6DF] bg-[#FBFBF7] overflow-hidden">
              {(
                [
                  {
                    view: 'food-entry',
                    icon: Utensils,
                    title: t.navFoodLog,
                    subtitle:
                      language === 'te'
                        ? 'రోజువారీ భారతీయ ఆహారాలను నమోదు చేయండి'
                        : 'Log Indian meals, servings & edits',
                  },
                  {
                    view: 'reports',
                    icon: FileText,
                    title: t.navReports,
                    subtitle:
                      language === 'te'
                        ? '7-రోజుల పోలిక & సారాంశం డౌన్‌లోడ్'
                        : '7-day trends, history & export',
                  },
                  {
                    view: 'profile',
                    icon: User,
                    title: t.navProfile,
                    subtitle:
                      language === 'te'
                        ? 'వయస్సు, బరువు & ICMR-NIN లక్ష్యాలు'
                        : 'Age, weight & ICMR-NIN targets',
                  },
                  {
                    view: 'guidelines',
                    icon: ShieldAlert,
                    title: t.guidelinesTitle,
                    subtitle:
                      language === 'te'
                        ? 'ఆరోగ్య మరియు భద్రతా మార్గదర్శకాలు'
                        : 'Health & dietary safety notes',
                  },
                ] as Array<{
                  view: AppView;
                  icon: typeof Utensils;
                  title: string;
                  subtitle: string;
                }>
              ).map((item) => {
                const Icon = item.icon;
                const isSelected = activeView === item.view;
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => openView(item.view)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-emerald-50/70' : 'hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#1B4D36] text-white'
                            : 'bg-emerald-50 text-[#1B4D36]'
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#1A2E22] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#5F6D62] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      className="w-4 h-4 text-[#8B978E] shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLanguage((prev) => (prev === 'en' ? 'te' : 'en'))}
                className="h-11 px-3 rounded-xl border border-[#DCE0D5] bg-white hover:bg-[#F3F5EF] flex items-center justify-center gap-2 text-xs font-semibold text-[#1A2E22] whitespace-nowrap cursor-pointer"
              >
                <Globe className="w-4 h-4 text-[#1B4D36]" aria-hidden="true" />
                <span>{language === 'en' ? 'తెలుగులోకి మార్చండి' : 'Switch to English'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLargeText((v) => !v)}
                aria-pressed={largeText}
                className={`h-11 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  largeText
                    ? 'bg-[#1B4D36] text-white border-[#1B4D36]'
                    : 'bg-white text-[#1A2E22] border-[#DCE0D5] hover:bg-[#F3F5EF]'
                }`}
              >
                <Type className="w-4 h-4" aria-hidden="true" />
                <span>{t.largeTextLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Mobile App Bottom Navigation (Compact <= 15% mobile height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E5DC] shadow-[0_-6px_24px_rgba(26,46,34,0.07)] pb-[env(safe-area-inset-bottom)] no-print"
      >
        <div className="max-w-md mx-auto h-[60px] grid grid-cols-5 items-end px-1.5 pb-1.5">
          <button
            type="button"
            onClick={() => openView('home')}
            className={`relative h-full flex flex-col items-center justify-end gap-0.5 rounded-xl transition-colors cursor-pointer ${
              activeBottomTab === 'home' && !moreMenuOpen
                ? 'text-[#168A45] font-semibold'
                : 'text-[#647067] hover:text-[#1A2E22] font-medium'
            }`}
          >
            {activeBottomTab === 'home' && !moreMenuOpen && (
              <span className="absolute top-0 w-6 h-0.5 rounded-full bg-[#168A45]" />
            )}
            <Home
              className="w-[19px] h-[19px]"
              strokeWidth={activeBottomTab === 'home' && !moreMenuOpen ? 2.3 : 1.9}
              aria-hidden="true"
            />
            <span className="text-[11px] leading-tight whitespace-nowrap">
              {language === 'te' ? 'హోమ్' : 'Home'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openView('nutrition')}
            className={`relative h-full flex flex-col items-center justify-end gap-0.5 rounded-xl transition-colors cursor-pointer ${
              activeBottomTab === 'nutrition' && !moreMenuOpen
                ? 'text-[#168A45] font-semibold'
                : 'text-[#647067] hover:text-[#1A2E22] font-medium'
            }`}
          >
            {activeBottomTab === 'nutrition' && !moreMenuOpen && (
              <span className="absolute top-0 w-6 h-0.5 rounded-full bg-[#168A45]" />
            )}
            <BarChart3
              className="w-[19px] h-[19px]"
              strokeWidth={activeBottomTab === 'nutrition' && !moreMenuOpen ? 2.3 : 1.9}
              aria-hidden="true"
            />
            <span className="text-[11px] leading-tight whitespace-nowrap">
              {language === 'te' ? 'పోషణ' : 'Nutrition'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openView('scan')}
            className="relative h-full flex flex-col items-center justify-end gap-0.5 cursor-pointer group"
          >
            <span
              className={`w-11 h-11 -mt-5 rounded-2xl flex items-center justify-center shadow-md ring-4 ring-white transition-transform active:scale-95 ${
                activeBottomTab === 'scan' && !moreMenuOpen
                  ? 'bg-[#13743A] text-white shadow-[#168A45]/35'
                  : 'bg-[#168A45] text-white shadow-[#168A45]/25 group-hover:bg-[#13743A]'
              }`}
            >
              <Camera className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span
              className={`text-[11px] leading-tight whitespace-nowrap ${
                activeBottomTab === 'scan' && !moreMenuOpen
                  ? 'text-[#168A45] font-bold'
                  : 'text-[#1B4D36] font-semibold'
              }`}
            >
              {language === 'te' ? 'స్కాన్' : 'Scan'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openView('health')}
            className={`relative h-full flex flex-col items-center justify-end gap-0.5 rounded-xl transition-colors cursor-pointer ${
              activeBottomTab === 'health' && !moreMenuOpen
                ? 'text-[#168A45] font-semibold'
                : 'text-[#647067] hover:text-[#1A2E22] font-medium'
            }`}
          >
            {activeBottomTab === 'health' && !moreMenuOpen && (
              <span className="absolute top-0 w-6 h-0.5 rounded-full bg-[#168A45]" />
            )}
            <Heart
              className="w-[19px] h-[19px]"
              strokeWidth={activeBottomTab === 'health' && !moreMenuOpen ? 2.3 : 1.9}
              aria-hidden="true"
            />
            <span className="text-[11px] leading-tight whitespace-nowrap">
              {language === 'te' ? 'ఆరోగ్యం' : 'Health'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            aria-expanded={moreMenuOpen}
            className={`relative h-full flex flex-col items-center justify-end gap-0.5 rounded-xl transition-colors cursor-pointer ${
              moreMenuOpen || activeBottomTab === 'more'
                ? 'text-[#168A45] font-semibold'
                : 'text-[#647067] hover:text-[#1A2E22] font-medium'
            }`}
          >
            {(moreMenuOpen || activeBottomTab === 'more') && (
              <span className="absolute top-0 w-6 h-0.5 rounded-full bg-[#168A45]" />
            )}
            <LayoutGrid
              className="w-[19px] h-[19px]"
              strokeWidth={moreMenuOpen || activeBottomTab === 'more' ? 2.3 : 1.9}
              aria-hidden="true"
            />
            <span className="text-[11px] leading-tight whitespace-nowrap">
              {language === 'te' ? 'మరిన్ని' : 'More'}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
