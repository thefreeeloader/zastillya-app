import React from 'react';
import {
  Clock,
  Users,
  Heart,
  UtensilsCrossed,
  Check,
  Flame,
  Search,
} from 'lucide-react';
import RecipeCover from './RecipeCover';
import { CATEGORY_THEMES } from '../data/initialRecipes';
import {
  t,
  translateCategory,
  translateDifficulty,
  formatCookTimeLocale,
  formatServingsLocale,
} from '../utils/i18n';

export default function RecipeCard({
  recipe,
  isInFeast,
  matchedIngredients = [],
  lang = 'uk',
  onSelect,
  onToggleFavorite,
  onToggleFeast,
}) {
  const tr = t(lang);
  const theme = CATEGORY_THEMES[recipe.category] || {
    badgeBg: 'craft-sticker-all bg-[#FEF3C7] text-[#92400E] border-[#F5D08A]',
    dot: 'bg-[#D97706]',
  };

  return (
    <article
      onClick={() => onSelect(recipe)}
      className="group flex w-full max-w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-linen-200 border-b-[4px] border-b-linen-300/90 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card active:translate-y-[1px]"
    >
      {/* Фото страви з м'яким градієнтом знизу та пастельним стікером категорії */}
      <div className="relative w-full">
        <RecipeCover
          image={recipe.image}
          title={recipe.title}
          category={recipe.category}
          className="aspect-[16/10] w-full"
        />

        {/* М'який градієнт знизу фото для контрасту плаваючих бейджів */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        {/* Пастельний стікер-тег категорії (не наїжджає на кнопки справа) */}
        <span
          className={`absolute left-3 top-3 inline-flex max-w-[calc(100%-7.75rem)] items-center gap-1.5 rounded-xl border border-b-2 px-2.5 py-1 text-xs font-bold shadow-sm ${theme.badgeBg}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${theme.dot || 'bg-[#D97706]'}`} />
          <span className="truncate">{translateCategory(recipe.category, lang)}</span>
        </span>

        {/* Плаваючі скляні бейджі часу приготування та калорійності поверх фото */}
        <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            {formatCookTimeLocale(recipe.cookTime, lang)}
          </span>
          {Number(recipe.calories) > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              <Flame className="h-3 w-3 shrink-0 text-amber-300" />
              {recipe.calories} {tr.kcal}
            </span>
          )}
        </div>

        {/* Тактильні кнопки дій поверх фото (44x44px) */}
        <div className="absolute right-3 top-3 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFeast(recipe);
            }}
            title={isInFeast ? tr.inFeastMenu : tr.addToFeastMenu}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-b-[3px] shadow-sm backdrop-blur-md transition-all active:translate-y-[2px] active:border-b ${
              isInFeast
                ? 'border-b-[#2F533A] bg-olive-600 text-white'
                : 'border-b-linen-300 bg-white/90 text-espresso-700 hover:bg-white hover:text-olive-600'
            }`}
          >
            {isInFeast ? (
              <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            ) : (
              <UtensilsCrossed className="h-4 w-4 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(recipe.id);
            }}
            title={recipe.isFavorite ? tr.inFavorites : tr.addToFavorites}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-b-[3px] shadow-sm backdrop-blur-md transition-all active:translate-y-[2px] active:border-b ${
              recipe.isFavorite
                ? 'border-b-terracotta-700 bg-terracotta-500 text-white'
                : 'border-b-linen-300 bg-white/90 text-espresso-700 hover:bg-white hover:text-terracotta-500'
            }`}
          >
            <Heart
              className="h-4 w-4 shrink-0"
              fill={recipe.isFavorite ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      {/* Текстовий контент картки */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-lg font-bold leading-snug tracking-tight text-espresso-900 transition-colors group-hover:text-terracotta-500 sm:text-xl">
          {recipe.title}
        </h3>

        {recipe.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-espresso-600">
            {recipe.description}
          </p>
        )}

        {/* Підказка, якщо пошук знайшов збіг серед інгредієнтів */}
        {matchedIngredients.length > 0 && (
          <div className="mt-3 inline-flex w-fit max-w-full items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <Search className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {tr.contains}: {matchedIngredients.slice(0, 2).join(', ')}
            </span>
          </div>
        )}

        {/* Метадані: кількість порцій та складність */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-linen-200 pt-3.5 text-xs font-bold text-espresso-600">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0 text-[#D97706]" />
            {formatServingsLocale(recipe.servings, lang)}
          </span>

          <span className="rounded-xl border border-linen-200 bg-linen-100 px-3 py-1 text-[11px] font-bold text-espresso-700">
            {translateDifficulty(recipe.difficulty, lang)}
          </span>
        </div>
      </div>
    </article>
  );
}
