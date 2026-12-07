import React, { useState } from 'react';
import { Utensils, Leaf, Flame } from 'lucide-react';
import { FoodCategory } from '../types/nutrition';

interface FoodThumbnailProps {
  imageUrl?: string;
  name: string;
  category?: FoodCategory;
  isVegetarian?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const CATEGORY_TINT: Record<FoodCategory, string> = {
  traditional: 'bg-amber-50 text-amber-800 border-amber-200/70',
  grains: 'bg-stone-100 text-stone-700 border-stone-200',
  pulses: 'bg-yellow-50 text-yellow-800 border-yellow-200/70',
  dairy: 'bg-sky-50 text-sky-800 border-sky-200/70',
  vegetables: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  fruits: 'bg-rose-50 text-rose-800 border-rose-200/70',
  protein: 'bg-orange-50 text-orange-800 border-orange-200/70',
  nuts: 'bg-amber-50 text-amber-900 border-amber-200/70',
  snacks: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const FoodThumbnail: React.FC<FoodThumbnailProps> = ({
  imageUrl,
  name,
  category = 'traditional',
  isVegetarian = true,
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-11 h-11 rounded-lg'
      : size === 'lg'
      ? 'w-24 h-20 rounded-xl'
      : 'w-14 h-14 rounded-xl';

  if (imageUrl && !imgFailed) {
    return (
      <div className={`${dims} relative shrink-0 overflow-hidden bg-slate-100 border border-slate-200/80`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const tintClass = CATEGORY_TINT[category] ?? CATEGORY_TINT.traditional;
  const Icon = category === 'vegetables' || category === 'fruits' ? Leaf : category === 'protein' ? Flame : Utensils;

  return (
    <div
      className={`${dims} shrink-0 flex flex-col items-center justify-center border ${tintClass}`}
      aria-label={name}
    >
      <Icon className="w-4 h-4 opacity-80" aria-hidden="true" />
      <span className="mt-0.5 text-[10px] font-semibold tracking-tight uppercase">
        {isVegetarian ? 'VEG' : 'NV'}
      </span>
    </div>
  );
};
