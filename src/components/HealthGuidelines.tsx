import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Translations } from '../data/translations';

interface HealthGuidelinesProps {
  t: Translations;
}

export const HealthGuidelines: React.FC<HealthGuidelinesProps> = ({ t }) => {
  return (
    <section
      id="guidelines-section"
      aria-label={t.guidelinesTitle}
      className="scroll-mt-20 bg-amber-50/60 border border-amber-200/90 rounded-2xl p-6 md:p-7"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-2.5">
          <h2 className="text-base font-bold text-slate-900">{t.guidelinesTitle}</h2>
          <ul className="space-y-1.5 text-xs md:text-sm text-slate-700 leading-relaxed list-disc pl-4">
            <li>{t.guideline1}</li>
            <li>{t.guideline2}</li>
            <li>{t.guideline3}</li>
          </ul>
        </div>
      </div>
    </section>
  );
};
