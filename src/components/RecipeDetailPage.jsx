import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  Users,
  Heart,
  Flame,
  Award,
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
  RotateCcw,
} from 'lucide-react';
import RecipeCover from './RecipeCover';
import CookingModeModal from './CookingModeModal';
import {
  formatCookTime,
  pluralize,
  scaleIngredientAmount,
  formatRecipeAsText,
} from '../utils/formatters';

export default function RecipeDetailPage({
  recipe,
  isInFeast,
  onBack,
  onToggleFavorite,
  onToggleFeast,
  onAddIngredientsToShopping,
  onEdit,
  onDelete,
  onNotify,
}) {
  const baseServings = Number(recipe.servings) || 4;
  const [servings, setServings] = useState(baseServings);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});
  const [cookingMode, setCookingMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setServings(Number(recipe.servings) || 4);
    setCheckedIngredients({});
    setCompletedSteps({});
    setConfirmDelete(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [recipe.id, recipe.servings]);

  const toggleIngredient = (id) => {
    setCheckedIngredients((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStep = (id) => {
    setCompletedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedIngredientsCount = recipe.ingredients.filter(
    (ing) => checkedIngredients[ing.id]
  ).length;

  const completedStepsCount = recipe.steps.filter(
    (step) => completedSteps[step.id]
  ).length;

  const stepsProgress = recipe.steps.length
    ? Math.round((completedStepsCount / recipe.steps.length) * 100)
    : 0;

  const scaleRatio = servings / baseServings;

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
    const unchecked = recipe.ingredients.filter(
      (ing) => !checkedIngredients[ing.id]
    );
    const useAll = unchecked.length === 0 || unchecked.length === recipe.ingredients.length;
    const listToSend = unchecked.length > 0 ? unchecked : recipe.ingredients;

    const scaled = listToSend.map((ing) => ({
      name: ing.name,
      amount: scaleIngredientAmount(ing.amount, baseServings, servings),
      unit: ing.unit,
    }));

    onAddIngredientsToShopping({
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      servings,
      useAllIngredients: useAll,
      ingredients: scaled,
    });
    onNotify(
      `Інгредієнти «${recipe.title}» (${servings} ${pluralize(servings, [
        'порція',
        'порції',
        'порцій',
      ])}) додано до списку покупок`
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
    <article className="animate-fade-up w-full max-w-full space-y-6 pb-10">
      {/* Верхня панель навігації сторінки рецепта */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-linen-200 bg-white px-4 py-2.5 text-sm font-semibold text-espresso-800 shadow-soft transition-colors hover:bg-linen-100"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-terracotta-500" />
          <span>Назад до рецептів</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(recipe.id)}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold shadow-soft transition-colors ${
              recipe.isFavorite
                ? 'border-terracotta-500 bg-terracotta-500 text-white'
                : 'border-linen-200 bg-white text-espresso-700 hover:bg-linen-100'
            }`}
          >
            <Heart
              className="h-4 w-4 shrink-0"
              fill={recipe.isFavorite ? 'currentColor' : 'none'}
            />
            <span className="hidden sm:inline">
              {recipe.isFavorite ? 'В обраному' : 'В обране'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(recipe)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-linen-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-espresso-800 shadow-soft transition-colors hover:bg-linen-100"
          >
            <Edit3 className="h-4 w-4 shrink-0 text-olive-600" />
            <span>Редагувати</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-700 shadow-soft transition-colors hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>Видалити</span>
            </button>
          ) : (
            <div className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-rose-800">
                Видалити страву?
              </span>
              <button
                type="button"
                onClick={() => onDelete(recipe.id)}
                className="min-h-[36px] rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Так
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[36px] rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-espresso-700 hover:bg-linen-100"
              >
                Ні
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Герой-блок: Велике фото + назва та опис */}
      <section className="w-full max-w-full overflow-hidden rounded-3xl border border-linen-200 bg-white shadow-card">
        <div className="relative w-full">
          <RecipeCover
            image={recipe.image}
            title={recipe.title}
            category={recipe.category}
            className="aspect-[16/10] max-h-[420px] w-full sm:aspect-[16/9]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-espresso-900/80 via-espresso-900/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/95 px-3.5 py-1 text-xs font-semibold text-terracotta-700 shadow-sm">
                {recipe.category}
              </span>
              {(recipe.isFestive || recipe.category === 'Святковий стіл') && (
                <span className="inline-flex items-center gap-1 rounded-full bg-olive-600/95 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  <Sparkles className="h-3 w-3" />
                  Святковий стіл
                </span>
              )}
            </div>
            <h1 className="mt-2.5 font-serif text-2xl font-bold text-white drop-shadow-sm sm:text-4xl">
              {recipe.title}
            </h1>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {recipe.description && (
            <p className="max-w-3xl text-base leading-relaxed text-espresso-700">
              {recipe.description}
            </p>
          )}

          {/* Ключові параметри + Калькулятор порцій */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Час готування */}
            <div className="flex items-center gap-3 rounded-2xl border border-linen-200 bg-linen-50/70 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-espresso-600">
                  Час готування
                </p>
                <p className="text-base font-bold text-espresso-900">
                  {formatCookTime(recipe.cookTime)}
                </p>
              </div>
            </div>

            {/* Калорійність (необов'язкове поле) */}
            {Number(recipe.calories) > 0 && (
              <div className="flex items-center gap-3 rounded-2xl border border-linen-200 bg-linen-50/70 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-espresso-600">
                    Калорійність
                  </p>
                  <p className="text-base font-bold text-espresso-900">
                    {recipe.calories} ккал
                    <span className="text-xs font-normal text-espresso-600">
                      {' '}
                      / порція
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Складність */}
            <div className="flex items-center gap-3 rounded-2xl border border-linen-200 bg-linen-50/70 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive-50 text-olive-600">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-espresso-600">
                  Складність
                </p>
                <p className="text-base font-bold text-espresso-900">
                  {recipe.difficulty}
                </p>
              </div>
            </div>

            {/* Калькулятор порцій */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-terracotta-200 bg-terracotta-50/50 p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta-500 text-white">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-terracotta-700">
                    Калькулятор порцій
                  </p>
                  <p className="text-base font-bold text-espresso-900">
                    {servings}{' '}
                    {pluralize(servings, ['порція', 'порції', 'порцій'])}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="Зменшити кількість порцій"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-terracotta-200 bg-white text-espresso-900 shadow-sm transition-colors hover:bg-terracotta-500 hover:text-white active:scale-95"
                >
                  <Minus className="h-4 w-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(40, s + 1))}
                  aria-label="Збільшити кількість порцій"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-terracotta-200 bg-white text-espresso-900 shadow-sm transition-colors hover:bg-terracotta-500 hover:text-white active:scale-95"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Панель швидких дій */}
          <div className="flex flex-col gap-2.5 border-t border-linen-100 pt-5 sm:flex-row sm:flex-wrap sm:items-center">
            {recipe.steps?.length > 0 && (
              <button
                type="button"
                onClick={() => setCookingMode(true)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-terracotta-600 sm:w-auto"
              >
                <Play className="h-4 w-4 shrink-0 fill-current" />
                <span>Режим готування</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleFeast(recipe, servings)}
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-colors sm:w-auto ${
                isInFeast
                  ? 'border-olive-600 bg-olive-600 text-white hover:bg-olive-700'
                  : 'border-olive-200 bg-olive-50 text-olive-700 hover:bg-olive-100'
              }`}
            >
              {isInFeast ? (
                <>
                  <Check className="h-4 w-4 shrink-0" />
                  <span>У святковому меню</span>
                </>
              ) : (
                <>
                  <UtensilsCrossed className="h-4 w-4 shrink-0" />
                  <span>У святкове меню</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSendToShopping}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-terracotta-200 bg-terracotta-50 px-4 py-2.5 text-center text-sm font-semibold text-terracotta-700 transition-colors hover:bg-terracotta-100 sm:w-auto"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 text-terracotta-600" />
              <span>Додати інгредієнти до списку покупок ({servings} порц.)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyRecipe}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-linen-200 bg-white px-4 py-2.5 text-sm font-semibold text-espresso-700 transition-colors hover:bg-linen-100 sm:w-auto"
            >
              <Copy className="h-4 w-4 shrink-0" />
              <span>Копіювати</span>
            </button>
          </div>
        </div>
      </section>

      {/* Основна двоколонкова секція: Інгредієнти + Кроки приготування */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Інгредієнти з чекбоксами та перерахунком */}
        <section className="h-fit rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-bold text-espresso-900">
                Інгредієнти
              </h2>
              <p className="mt-0.5 text-xs text-espresso-600">
                Додано {checkedIngredientsCount} із {recipe.ingredients.length}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {servings !== baseServings && (
                <button
                  type="button"
                  onClick={() => setServings(baseServings)}
                  title="Повернути базову кількість порцій"
                  className="inline-flex items-center gap-1 rounded-xl bg-terracotta-50 px-2.5 py-1.5 text-xs font-semibold text-terracotta-700 hover:bg-terracotta-100"
                >
                  ×{Math.round(scaleRatio * 100) / 100}
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
              {checkedIngredientsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIngredients({})}
                  className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-olive-700 hover:bg-olive-50"
                >
                  Скинути
                </button>
              )}
            </div>
          </div>

          <ul className="mt-4 divide-y divide-linen-100">
            {recipe.ingredients.map((ing) => {
              const isChecked = !!checkedIngredients[ing.id];
              const scaledAmount = scaleIngredientAmount(
                ing.amount,
                baseServings,
                servings
              );
              const measure = [scaledAmount, ing.unit]
                .filter(Boolean)
                .join(' ');

              return (
                <li key={ing.id}>
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-1.5 py-3 transition-colors hover:bg-linen-50/80">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleIngredient(ing.id)}
                        className="h-5 w-5 shrink-0 cursor-pointer rounded-md border-linen-300 accent-olive-600"
                      />
                      <span
                        className={`text-sm transition-colors sm:text-base ${
                          isChecked
                            ? 'text-espresso-600/50 line-through'
                            : 'font-medium text-espresso-900'
                        }`}
                      >
                        {ing.name}
                      </span>
                    </div>
                    {measure && (
                      <span
                        className={`shrink-0 text-sm font-bold transition-colors ${
                          isChecked
                            ? 'text-espresso-600/40 line-through'
                            : 'text-terracotta-600'
                        }`}
                      >
                        {measure}
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Покрокове приготування з інтерактивними чекбоксами */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso-900">
                  Покрокове приготування
                </h2>
                <p className="mt-0.5 text-xs text-espresso-600">
                  Виконано {completedStepsCount} із {recipe.steps.length} етапів
                </p>
              </div>
              {completedStepsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCompletedSteps({})}
                  className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-olive-700 hover:bg-olive-50"
                >
                  Скинути кроки
                </button>
              )}
            </div>

            {/* Прогрес приготування */}
            <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-linen-100">
              <div
                className="h-full rounded-full bg-olive-600 transition-all duration-300"
                style={{ width: `${stepsProgress}%` }}
              />
            </div>

            <ol className="mt-5 space-y-3.5">
              {recipe.steps.map((step, index) => {
                const isDone = !!completedSteps[step.id];
                return (
                  <li key={step.id}>
                    <label
                      className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-all ${
                        isDone
                          ? 'border-olive-200 bg-olive-50/60'
                          : 'border-linen-200/80 bg-linen-50/40 hover:border-linen-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleStep(step.id)}
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded-md border-linen-300 accent-olive-600"
                      />
                      <div className="flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isDone
                                ? 'bg-olive-600 text-white'
                                : 'bg-terracotta-100 text-terracotta-700'
                            }`}
                          >
                            Крок {index + 1}
                          </span>
                          {Number(step.timerMinutes) > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-terracotta-600 shadow-sm">
                              <Timer className="h-3.5 w-3.5" />
                              {step.timerMinutes} хв
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm leading-relaxed sm:text-base ${
                            isDone
                              ? 'text-espresso-600/60 line-through'
                              : 'text-espresso-900'
                          }`}
                        >
                          {step.text}
                        </p>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Нотатка / Секрет приготування */}
          {recipe.notes && (
            <section className="rounded-3xl border border-amber-200/80 bg-amber-50/70 p-5 shadow-soft">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h3 className="text-sm font-bold text-amber-900">
                    Секрет приготування
                  </h3>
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
                  className="rounded-full bg-linen-200/70 px-3.5 py-1 text-xs font-medium text-espresso-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
