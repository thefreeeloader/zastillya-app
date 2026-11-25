import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  Users,
  Heart,
  Flame,
  Edit3,
  Trash2,
  Copy,
  ShoppingBag,
  UtensilsCrossed,
  Play,
  Check,
  Minus,
  Plus,
  Sparkles,
  Timer,
} from 'lucide-react';
import RecipeCover from './RecipeCover';
import CookingModeModal from './CookingModeModal';
import {
  formatCookTime,
  pluralize,
  scaleIngredientAmount,
  formatRecipeAsText,
} from '../utils/formatters';

export default function RecipeDetailModal({
  recipe,
  isInFeast,
  onClose,
  onToggleFavorite,
  onToggleFeast,
  onAddIngredientsToShopping,
  onEdit,
  onDelete,
  onNotify,
}) {
  const [servings, setServings] = useState(recipe.servings || 4);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});
  const [cookingMode, setCookingMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setServings(recipe.servings || 4);
    setCheckedIngredients({});
    setCompletedSteps({});
    setConfirmDelete(false);
  }, [recipe.id, recipe.servings]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !cookingMode) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, cookingMode]);

  const toggleIngredient = (id) => {
    setCheckedIngredients((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStep = (id) => {
    setCompletedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyRecipe = async () => {
    try {
      const text = formatRecipeAsText(recipe, servings);
      await navigator.clipboard.writeText(text);
      onNotify('Рецепт скопійовано в буфер обміну');
    } catch {
      onNotify('Не вдалося скопіювати текст');
    }
  };

  const handleSendToShopping = () => {
    const unchecked = recipe.ingredients.filter((ing) => !checkedIngredients[ing.id]);
    const listToSend = unchecked.length > 0 ? unchecked : recipe.ingredients;

    const scaled = listToSend.map((ing) => ({
      name: ing.name,
      amount: scaleIngredientAmount(ing.amount, recipe.servings, servings),
      unit: ing.unit,
      source: recipe.title,
    }));

    onAddIngredientsToShopping(scaled);
    onNotify(
      `Додано ${scaled.length} ${pluralize(scaled.length, [
        'позицію',
        'позиції',
        'позицій',
      ])} у список покупок`
    );
  };

  if (cookingMode) {
    return (
      <CookingModeModal
        recipe={recipe}
        servings={servings}
        onClose={() => setCookingMode(false)}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-espresso-900/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-linen-50 shadow-2xl sm:rounded-3xl"
      >
        {/* Кнопка закриття поверх обкладинки */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити рецепт"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-espresso-800 shadow-soft backdrop-blur-md transition-colors hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Прокручуваний контент */}
        <div className="overflow-y-auto">
          {/* Обкладинка */}
          <div className="relative">
            <RecipeCover
              image={recipe.image}
              title={recipe.title}
              category={recipe.category}
              className="h-60 w-full sm:h-72"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-espresso-900/75 via-espresso-900/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-terracotta-700 backdrop-blur-md">
                  {recipe.category}
                </span>
                <h2 className="mt-2 font-serif text-2xl font-bold text-white drop-shadow-sm sm:text-3xl">
                  {recipe.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleFavorite(recipe.id)}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full backdrop-blur-md transition-transform active:scale-90 ${
                  recipe.isFavorite
                    ? 'bg-terracotta-500 text-white'
                    : 'bg-white/90 text-espresso-800 hover:bg-white'
                }`}
                title={recipe.isFavorite ? 'В обраному' : 'Додати в обране'}
              >
                <Heart
                  className="h-5 w-5"
                  fill={recipe.isFavorite ? 'currentColor' : 'none'}
                />
              </button>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-7">
            {/* Короткий опис */}
            {recipe.description && (
              <p className="text-sm leading-relaxed text-espresso-700 sm:text-base">
                {recipe.description}
              </p>
            )}

            {/* Ключові метрики + Перерахунок порцій */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-2xl border border-linen-200 bg-white p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-espresso-600">
                    Час готування
                  </p>
                  <p className="text-sm font-bold text-espresso-900">
                    {formatCookTime(recipe.cookTime)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-linen-200 bg-white p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-espresso-600">
                    Складність
                  </p>
                  <p className="text-sm font-bold text-espresso-900">
                    {recipe.difficulty}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-2xl border border-linen-200 bg-white p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-olive-50 text-olive-600">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-espresso-600">
                      Порції
                    </p>
                    <p className="text-sm font-bold text-espresso-900">
                      {servings}{' '}
                      {pluralize(servings, ['порція', 'порції', 'порцій'])}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-linen-200 bg-linen-50 text-espresso-800 hover:bg-linen-100"
                    aria-label="Зменшити кількість порцій"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.min(30, s + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-linen-200 bg-linen-50 text-espresso-800 hover:bg-linen-100"
                    aria-label="Збільшити кількість порцій"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Основні дії */}
            <div className="flex flex-wrap items-center gap-2.5">
              {recipe.steps?.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCookingMode(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-terracotta-600"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Почати готувати
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleFeast(recipe, servings)}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isInFeast
                    ? 'border-olive-600 bg-olive-600 text-white hover:bg-olive-700'
                    : 'border-olive-200 bg-olive-50 text-olive-700 hover:bg-olive-100'
                }`}
              >
                {isInFeast ? (
                  <>
                    <Check className="h-4 w-4" />У святковому меню
                  </>
                ) : (
                  <>
                    <UtensilsCrossed className="h-4 w-4" />У святкове меню
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSendToShopping}
                className="inline-flex items-center gap-2 rounded-2xl border border-linen-200 bg-white px-4 py-2.5 text-sm font-semibold text-espresso-800 transition-colors hover:bg-linen-100"
              >
                <ShoppingBag className="h-4 w-4 text-terracotta-500" />
                Додати в покупки
              </button>
            </div>

            {/* Інгредієнти */}
            <section className="rounded-3xl border border-linen-200 bg-white p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-bold text-espresso-900">
                  Інгредієнти
                </h3>
                <span className="text-xs text-espresso-600">
                  Позначте продукти, які вже є вдома
                </span>
              </div>

              <ul className="divide-y divide-linen-100">
                {recipe.ingredients.map((ing) => {
                  const isChecked = !!checkedIngredients[ing.id];
                  const scaledAmount = scaleIngredientAmount(
                    ing.amount,
                    recipe.servings,
                    servings
                  );
                  const measure = [scaledAmount, ing.unit]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <li key={ing.id}>
                      <button
                        type="button"
                        onClick={() => toggleIngredient(ing.id)}
                        className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-linen-50/70"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              isChecked
                                ? 'border-olive-600 bg-olive-600 text-white'
                                : 'border-linen-300 bg-white'
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span
                            className={`text-sm sm:text-base ${
                              isChecked
                                ? 'text-espresso-600/60 line-through'
                                : 'text-espresso-900'
                            }`}
                          >
                            {ing.name}
                          </span>
                        </div>
                        {measure && (
                          <span
                            className={`shrink-0 text-sm font-semibold ${
                              isChecked
                                ? 'text-espresso-600/50 line-through'
                                : 'text-terracotta-600'
                            }`}
                          >
                            {measure}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Покрокове приготування */}
            <section className="rounded-3xl border border-linen-200 bg-white p-5">
              <h3 className="mb-4 font-serif text-xl font-bold text-espresso-900">
                Приготування
              </h3>
              <ol className="space-y-3.5">
                {recipe.steps.map((step, index) => {
                  const isDone = !!completedSteps[step.id];
                  return (
                    <li
                      key={step.id}
                      onClick={() => toggleStep(step.id)}
                      className={`flex cursor-pointer gap-3.5 rounded-2xl border p-3.5 transition-all ${
                        isDone
                          ? 'border-olive-200 bg-olive-50/60'
                          : 'border-linen-100 bg-linen-50/50 hover:border-linen-200'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                          isDone
                            ? 'bg-olive-600 text-white'
                            : 'bg-terracotta-100 text-terracotta-700'
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : index + 1}
                      </span>
                      <div className="flex-1">
                        <p
                          className={`text-sm leading-relaxed sm:text-base ${
                            isDone
                              ? 'text-espresso-600 line-through'
                              : 'text-espresso-900'
                          }`}
                        >
                          {step.text}
                        </p>
                        {Number(step.timerMinutes) > 0 && (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-terracotta-600 shadow-sm">
                            <Timer className="h-3.5 w-3.5" />
                            Таймер: {step.timerMinutes} хв
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* Нотатка кухаря */}
            {recipe.notes && (
              <section className="rounded-3xl border border-amber-200/80 bg-amber-50/60 p-5">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-900">
                      Секрет приготування
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-amber-950/80">
                      {recipe.notes}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Теги */}
            {recipe.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {recipe.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-linen-200/70 px-3 py-1 text-xs font-medium text-espresso-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Нижня панель керування рецептом */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-linen-200 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyRecipe}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-linen-200 bg-white px-3.5 py-2 text-xs font-semibold text-espresso-700 hover:bg-linen-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Копіювати текст
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(recipe)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-linen-200 bg-white px-3.5 py-2 text-xs font-semibold text-espresso-700 hover:bg-linen-100"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Редагувати
                </button>
              </div>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Видалити
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-1.5">
                  <span className="text-xs font-medium text-rose-800">
                    Видалити рецепт?
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(recipe.id)}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Так
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-espresso-700"
                  >
                    Ні
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
