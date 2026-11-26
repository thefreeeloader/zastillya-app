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
import { formatCookTime, pluralize } from '../utils/formatters';

export default function RecipeCard({
  recipe,
  isInFeast,
  matchedIngredients = [],
  onSelect,
  onToggleFavorite,
  onToggleFeast,
}) {
  const theme = CATEGORY_THEMES[recipe.category] || {
    badgeBg: 'bg-linen-100 text-espresso-700 border-linen-200',
  };

  return (
    <article
      onClick={() => onSelect(recipe)}
      className="group flex w-full max-w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-linen-200/80 bg-white shadow-soft transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-linen-300 hover:shadow-card"
    >
      {/* Фото страви */}
      <div className="relative w-full">
        <RecipeCover
          image={recipe.image}
          title={recipe.title}
          category={recipe.category}
          className="aspect-[16/10] w-full"
        />

        {/* Категорія */}
        <span
          className={`absolute left-3.5 top-3.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${theme.badgeBg} bg-white/90`}
        >
          {recipe.category}
        </span>

        {/* Кнопки дій поверх фото (44x44px для зручного натискання пальцем) */}
        <div className="absolute right-3 top-3 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFeast(recipe);
            }}
            title={
              isInFeast
                ? 'Прибрати зі святкового меню'
                : 'Додати у святкове меню'
            }
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full backdrop-blur-md transition-all active:scale-90 ${
              isInFeast
                ? 'bg-olive-600 text-white shadow-sm'
                : 'bg-white/90 text-espresso-700 hover:bg-white hover:text-olive-600'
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
            title={recipe.isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full backdrop-blur-md transition-all active:scale-90 ${
              recipe.isFavorite
                ? 'bg-terracotta-500 text-white shadow-sm'
                : 'bg-white/90 text-espresso-700 hover:bg-white hover:text-terracotta-500'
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
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-serif text-lg font-bold leading-snug text-espresso-900 transition-colors group-hover:text-terracotta-600 sm:text-xl">
          {recipe.title}
        </h3>

        {recipe.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-espresso-600">
            {recipe.description}
          </p>
        )}

        {/* Підказка, якщо пошук знайшов збіг серед інгредієнтів */}
        {matchedIngredients.length > 0 && (
          <div className="mt-3 inline-flex w-fit max-w-full items-center gap-1.5 rounded-xl bg-olive-50 px-2.5 py-1 text-xs font-medium text-olive-700">
            <Search className="h-3 w-3 shrink-0" />
            <span className="truncate">
              Містить: {matchedIngredients.slice(0, 2).join(', ')}
            </span>
          </div>
        )}

        {/* Метадані: час приготування, кількість порцій, калорійність */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-linen-100 pt-4 text-xs font-medium text-espresso-700">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-terracotta-500" />
              {formatCookTime(recipe.cookTime)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-olive-600" />
              {recipe.servings}{' '}
              {pluralize(recipe.servings, ['порція', 'порції', 'порцій'])}
            </span>
          </div>

          {Number(recipe.calories) > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-linen-100 px-2.5 py-1 text-[11px] font-semibold text-espresso-700">
              <Flame className="h-3 w-3 text-terracotta-500" />
              {recipe.calories} ккал
            </span>
          ) : (
            <span className="rounded-lg bg-linen-100 px-2.5 py-1 text-[11px] font-semibold text-espresso-700">
              {recipe.difficulty}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
