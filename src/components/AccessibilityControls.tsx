import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Type as TypeIcon, RotateCcw, Calendar } from 'lucide-react';
import { Translations } from '../data/translations';
import {
  DailyNutritionSummary,
  Language,
  PersonalizedRequirements,
  UserProfile,
} from '../types/nutrition';

interface AccessibilityControlsProps {
  language: Language;
  largeText: boolean;
  profile: UserProfile;
  requirements: PersonalizedRequirements;
  summary: DailyNutritionSummary;
  selectedDate: string;
  availableDates: string[];
  t: Translations;
  onToggleLargeText: () => void;
  onSelectDate: (date: string) => void;
  onResetSampleData: () => void;
}

export const AccessibilityControls: React.FC<AccessibilityControlsProps> = ({
  language,
  largeText,
  profile,
  requirements,
  summary,
  selectedDate,
  availableDates,
  t,
  onToggleLargeText,
  onSelectDate,
  onResetSampleData,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechError(t.voiceNotSupported);
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    setSpeechError(null);
    window.speechSynthesis.cancel();

    const cal = summary.progress.calories;
    const prot = summary.progress.protein;
    const iron = summary.progress.iron;
    const calc = summary.progress.calcium;
    const sugar = summary.progress.addedSugar;

    const spokenText =
      language === 'te'
        ? `${profile.name}, వయస్సు ${profile.age} సంవత్సరాలు, ${requirements.ageCategoryLabelTe} వర్గం. ` +
          `మీ రోజువారీ కేలరీ లక్ష్యం ${cal.target} కిలోకేలరీలు, మీరు ${cal.actual} తీసుకున్నారు. ` +
          `ప్రోటీన్ ${prot.actual} గ్రాములు, లక్ష్యం ${prot.target} గ్రాములు. ` +
          `ఇనుము ${iron.actual} మిల్లీగ్రాములు, కాల్షియం ${calc.actual} మిల్లీగ్రాములు. ` +
          `అదనపు చక్కెర ${sugar.actual} గ్రాములు, గరిష్ట పరిమితి ${sugar.target} గ్రాములు. ` +
          `ఇది సాధారణ పోషకాహార అవగాహన మాత్రమే.`
        : `Nutrition summary for ${profile.name}, age ${profile.age}, ${requirements.ageCategoryLabelEn} category. ` +
          `Calories consumed: ${cal.actual} of ${cal.target} kilocalories. ` +
          `Protein: ${prot.actual} grams of ${prot.target} grams. ` +
          `Iron: ${iron.actual} milligrams of ${iron.target} milligrams. ` +
          `Calcium: ${calc.actual} milligrams of ${calc.target} milligrams. ` +
          `Added sugar: ${sugar.actual} grams out of your ${sugar.target} gram upper limit. ` +
          `This is general nutrition education, not medical advice.`;

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-white border border-[#E4E6DF] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 no-print">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleLargeText}
          aria-pressed={largeText}
          className={`h-10 px-3.5 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            largeText
              ? 'bg-[#1B4D36] text-white border-[#1B4D36]'
              : 'bg-[#FBFBF7] text-[#1A2E22] border-[#DCE0D5] hover:bg-[#F3F5EF]'
          }`}
        >
          <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.largeTextLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleVoice}
          className={`h-10 px-3.5 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isSpeaking
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-[#FBFBF7] text-[#1A2E22] border-[#DCE0D5] hover:bg-[#F3F5EF]'
          }`}
        >
          {isSpeaking ? (
            <>
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.voiceStop}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#1B4D36]" aria-hidden="true" />
              <span>
                {language === 'te' ? 'పూర్తి పోషణ వివరాలు వినండి' : 'Read Full Nutrition Summary'}
              </span>
            </>
          )}
        </button>

        {speechError && <span className="text-xs text-red-700">{speechError}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label
          htmlFor="active-date-select"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B594F]"
        >
          <Calendar className="w-3.5 h-3.5 text-[#1B4D36]" aria-hidden="true" />
          <span>{language === 'te' ? 'తేదీ:' : 'Viewing Date:'}</span>
        </label>
        <select
          id="active-date-select"
          value={selectedDate}
          onChange={(e) => onSelectDate(e.target.value)}
          className="h-10 px-3 rounded-xl border border-[#DCE0D5] bg-white text-xs font-mono tabular-nums text-[#1A2E22]"
        >
          {availableDates.map((d, idx) => (
            <option key={d} value={d}>
              {idx === availableDates.length - 1
                ? `${d} (${language === 'te' ? 'ఈ రోజు' : 'Today'})`
                : d}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onResetSampleData}
          className="h-10 px-3.5 inline-flex items-center gap-1.5 rounded-xl border border-[#DCE0D5] bg-white hover:bg-[#F3F5EF] text-xs font-medium text-[#4B594F] transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{language === 'te' ? 'నమూనా డేటా రీసెట్' : 'Reset Sample Data'}</span>
        </button>
      </div>
    </div>
  );
};
