import React, { useState, useEffect } from 'react';
import {
  Soup,
  Utensils,
  Coffee,
  Salad,
  CakeSlice,
  Sparkles,
  ChefHat,
} from 'lucide-react';
import { CATEGORY_THEMES } from '../data/initialRecipes';

const CATEGORY_ICONS = {
  Сніданки: Coffee,
  'Перші страви': Soup,
  'Основні страви': Utensils,
  Салати: Salad,
  'Випічка та десерти': CakeSlice,
  'Святковий стіл': Sparkles,
};

export default function RecipeCover({ image, title, category, className = 'h-48' }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [image]);

  const theme = CATEGORY_THEMES[category] || {
    gradient: 'from-terracotta-500 via-terracotta-600 to-espresso-800',
  };
  const Icon = CATEGORY_ICONS[category] || ChefHat;

  if (image && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-linen-200 ${className}`}>
        <img
          src={image}
          alt={title}
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${theme.gradient} ${className}`}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-black/10" />
      <div className="relative flex flex-col items-center gap-2 text-white/90">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
          <Icon className="h-7 w-7" strokeWidth={1.75} />
        </div>
        <span className="text-xs font-medium tracking-wide text-white/80">{category}</span>
      </div>
    </div>
  );
}
