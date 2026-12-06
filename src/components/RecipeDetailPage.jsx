import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Clock,
  Users,
  Heart,
  Flame,
  Award,
  Edit3,
  Trash2,
  Share2,
  ShoppingBag,
  UtensilsCrossed,
  Play,
  Pause,
  Check,
  Minus,
  Plus,
  Sparkles,
  Timer,
  RotateCcw,
  Lightbulb,
  BellRing,
  X,
} from 'lucide-react';
import RecipeCover from './RecipeCover';
import CookingModeModal from './CookingModeModal';
import { CATEGORY_THEMES } from '../data/initialRecipes';
import {
  scaleIngredientAmount,
  formatRecipeAsText,
  extractStepDurationSeconds,
  formatCountdown,
  triggerTimerAlarm,
  copyTextToClipboard,
} from '../utils/formatters';
import {
  t,
  translateCategory,
  translateDifficulty,
  translateUnit,
  formatCookTimeLocale,
  formatServingsLocale,
} from '../utils/i18n';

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
  lang = 'uk',
}) {
  const tr = t(lang);
  const baseServings = Number(recipe.servings) || 4;
  const [servings, setServings] = useState(baseServings);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});
  const [cookingMode, setCookingMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // 1. Режим «Не вимикати екран» (Screen Wake Lock API) — увімкнений за замовчуванням на сторінці рецепта
  const [keepAwake, setKeepAwake] = useState(true);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const releaseWakeLock = async () => {
      if (wakeLockRef.current) {
        try {
          await wakeLockRef.current.release();
        } catch {}
        wakeLockRef.current = null;
      }
    };

    const requestWakeLock = async () => {
      if (!keepAwake || cancelled) return;
      if (
        typeof navigator === 'undefined' ||
        !('wakeLock' in navigator) ||
        typeof navigator.wakeLock?.request !== 'function'
      ) {
        return;
      }
      try {
        await releaseWakeLock();
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          try {
            await sentinel.release();
          } catch {}
          return;
        }
        wakeLockRef.current = sentinel;
        sentinel.addEventListener('release', () => {
          if (wakeLockRef.current === sentinel) {
            wakeLockRef.current = null;
          }
        });
      } catch {
        // Безпечна обробка (наприклад, низький заряд батареї або обмеження WebView)
      }
    };

    if (keepAwake) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && keepAwake) {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseWakeLock();
    };
  }, [keepAwake]);

  // 2. Розумні вбудовані мульти-таймери для кроків приготування
  const detectedStepSeconds = useMemo(() => {
    const map = {};
    (recipe.steps || []).forEach((step) => {
      const sec = extractStepDurationSeconds(step);
      if (sec > 0) map[step.id] = sec;
    });
    return map;
  }, [recipe.steps]);

  const [stepTimers, setStepTimers] = useState({});
  const [timerAlerts, setTimerAlerts] = useState([]);
  const alertedStepsRef = useRef(new Set());

  useEffect(() => {
    setServings(Number(recipe.servings) || 4);
    setCheckedIngredients({});
    setCompletedSteps({});
    setConfirmDelete(false);
    setStepTimers({});
    setTimerAlerts([]);
    alertedStepsRef.current.clear();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [recipe.id, recipe.servings]);

  const activeTimersCount = useMemo(
    () => Object.values(stepTimers).filter((t) => t.running).length,
    [stepTimers]
  );

  useEffect(() => {
    if (activeTimersCount === 0) return;
    const intervalId = setInterval(() => {
      setStepTimers((prev) => {
        let changed = false;
        const next = { ...prev };
        Object.keys(prev).forEach((stepId) => {
          const entry = prev[stepId];
          if (!entry || !entry.running) return;
          changed = true;
          if (entry.remaining <= 1) {
            next[stepId] = {
              ...entry,
              remaining: 0,
              running: false,
              finished: true,
            };
          } else {
            next[stepId] = { ...entry, remaining: entry.remaining - 1 };
          }
        });
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [activeTimersCount]);

  // Реакція на завершення таймера (сумісно з React 18 automatic batching): звук + вібрація + банер
  useEffect(() => {
    const newlyFinished = [];
    Object.entries(stepTimers).forEach(([stepId, entry]) => {
      if (entry?.finished) {
        if (!alertedStepsRef.current.has(stepId)) {
          alertedStepsRef.current.add(stepId);
          newlyFinished.push({
            stepId,
            stepNumber: entry.stepNumber,
            id: `${stepId}-${Date.now()}`,
          });
        }
      } else if (alertedStepsRef.current.has(stepId)) {
        alertedStepsRef.current.delete(stepId);
      }
    });

    if (newlyFinished.length > 0) {
      triggerTimerAlarm();
      setTimerAlerts((prev) => {
        const existingIds = new Set(prev.map((a) => a.stepId));
        const toAdd = newlyFinished.filter((item) => !existingIds.has(item.stepId));
        return toAdd.length > 0 ? [...toAdd, ...prev] : prev;
      });
    }
  }, [stepTimers]);

  const toggleStepTimer = (stepId, stepNumber, initialSeconds) => {
    setStepTimers((prev) => {
      const existing = prev[stepId];
      if (!existing) {
        return {
          ...prev,
          [stepId]: {
            stepNumber,
            initial: initialSeconds,
            remaining: initialSeconds,
            running: true,
            finished: false,
          },
        };
      }
      if (existing.remaining <= 0) {
        return {
          ...prev,
          [stepId]: {
            ...existing,
            remaining: initialSeconds,
            running: true,
            finished: false,
          },
        };
      }
      return {
        ...prev,
        [stepId]: {
          ...existing,
          running: !existing.running,
          finished: false,
        },
      };
    });
    setTimerAlerts((prev) => prev.filter((a) => a.stepId !== stepId));
  };

  const resetStepTimer = (stepId, stepNumber, initialSeconds) => {
    setStepTimers((prev) => ({
      ...prev,
      [stepId]: {
        stepNumber,
        initial: initialSeconds,
        remaining: initialSeconds,
        running: false,
        finished: false,
      },
    }));
    setTimerAlerts((prev) => prev.filter((a) => a.stepId !== stepId));
  };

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

  // 3. Поділитися рецептом у месенджери (navigator.share -> буфер обміну)
  const handleShareRecipe = async () => {
    const text = formatRecipeAsText(recipe, servings);
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function'
    ) {
      try {
        await navigator.share({
          title: `${recipe.title} — Книга смаків`,
          text,
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        // Якщо нативний share не спрацював — копіюємо у буфер
      }
    }

    const copied = await copyTextToClipboard(text);
    if (copied) {
      onNotify(tr.shareCopiedToast);
    } else {
      onNotify(
        lang === 'en'
          ? 'Could not copy text'
          : 'Не вдалося скопіювати текст'
      );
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
      lang === 'en'
        ? `Added "${recipe.title}" (${formatServingsLocale(servings, lang)}) to shopping list`
        : `Інгредієнти «${recipe.title}» (${formatServingsLocale(servings, lang)}) додано до списку покупок`
    );
  };

  if (cookingMode) {
    return (
      <CookingModeModal
        recipe={recipe}
        servings={servings}
        onClose={() => setCookingMode(false)}
        lang={lang}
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
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-linen-200 border-b-[3px] border-b-linen-300 bg-white px-4 py-2.5 text-sm font-bold text-espresso-800 shadow-soft transition-all active:translate-y-[2px] active:border-b hover:bg-linen-100"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-terracotta-500" />
          <span>{tr.backToRecipes}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(recipe.id)}
            aria-label={recipe.isFavorite ? tr.inFavorites : tr.addToFavorites}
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
              {recipe.isFavorite ? tr.inFavorites : tr.addToFavorites}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(recipe)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-linen-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-espresso-800 shadow-soft transition-colors hover:bg-linen-100"
          >
            <Edit3 className="h-4 w-4 shrink-0 text-olive-600" />
            <span>{tr.edit}</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-700 shadow-soft transition-colors hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>{tr.delete}</span>
            </button>
          ) : (
            <div className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-rose-800">
                {tr.deleteConfirm}
              </span>
              <button
                type="button"
                onClick={() => onDelete(recipe.id)}
                className="min-h-[36px] rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {tr.yes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[36px] rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-espresso-700 hover:bg-linen-100"
              >
                {tr.no}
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
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl border border-b-2 px-3 py-1 text-xs font-bold shadow-sm ${
                  CATEGORY_THEMES[recipe.category]?.badgeBg ||
                  'bg-[#FEF3C7] text-[#92400E] border-[#F5D08A]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    CATEGORY_THEMES[recipe.category]?.dot || 'bg-[#D97706]'
                  }`}
                />
                {translateCategory(recipe.category, lang)}
              </span>
              {(recipe.isFestive || recipe.category === 'Святковий стіл') && (
                <span className="inline-flex items-center gap-1 rounded-xl border border-b-2 border-[#B45309] bg-[#D97706] px-3 py-1 text-xs font-bold text-white shadow-sm">
                  <Sparkles className="h-3 w-3" />
                  {translateCategory('Святковий стіл', lang)}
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
                  {tr.cookTimeLabel}
                </p>
                <p className="text-base font-bold text-espresso-900">
                  {formatCookTimeLocale(recipe.cookTime, lang)}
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
                    {tr.caloriesLabel}
                  </p>
                  <p className="text-base font-bold text-espresso-900">
                    {recipe.calories} {tr.kcal}
                    <span className="text-xs font-normal text-espresso-600">
                      {' '}
                      {tr.perServing}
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
                  {tr.difficultyLabel}
                </p>
                <p className="text-base font-bold text-espresso-900">
                  {translateDifficulty(recipe.difficulty, lang)}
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
                    {tr.portionCalc}
                  </p>
                  <p className="text-base font-bold text-espresso-900">
                    {formatServingsLocale(servings, lang)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label={lang === 'en' ? 'Decrease servings' : 'Зменшити кількість порцій'}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-terracotta-200 bg-white text-espresso-900 shadow-sm transition-colors hover:bg-terracotta-500 hover:text-white active:scale-95"
                >
                  <Minus className="h-4 w-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(40, s + 1))}
                  aria-label={lang === 'en' ? 'Increase servings' : 'Збільшити кількість порцій'}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-terracotta-200 bg-white text-espresso-900 shadow-sm transition-colors hover:bg-terracotta-500 hover:text-white active:scale-95"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Панель швидких дій із тактильною нижньою рамкою */}
          <div className="flex flex-col gap-2.5 border-t border-dashed border-linen-200 pt-5 sm:flex-row sm:flex-wrap sm:items-center">
            {recipe.steps?.length > 0 && (
              <button
                type="button"
                onClick={() => setCookingMode(true)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border-b-[3px] border-b-terracotta-700 bg-terracotta-500 px-5 py-2.5 text-sm font-bold text-white shadow-soft transition-all active:translate-y-[2px] active:border-b hover:bg-terracotta-600 sm:w-auto"
              >
                <Play className="h-4 w-4 shrink-0 fill-current" />
                <span>{tr.cookingMode}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleFeast(recipe, servings)}
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-b-[3px] px-4 py-2.5 text-sm font-bold transition-all active:translate-y-[2px] active:border-b sm:w-auto ${
                isInFeast
                  ? 'border-olive-600 border-b-[#2F533A] bg-olive-600 text-white hover:bg-olive-700'
                  : 'border-olive-200 border-b-olive-300 bg-olive-50 text-olive-700 hover:bg-olive-100'
              }`}
            >
              {isInFeast ? (
                <>
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{tr.inFeastMenu}</span>
                </>
              ) : (
                <>
                  <UtensilsCrossed className="h-4 w-4 shrink-0" />
                  <span>{tr.addToFeastMenu}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSendToShopping}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-amber-300 border-b-[3px] border-b-[#D97706] bg-amber-50 px-4 py-2.5 text-center text-sm font-bold text-amber-900 transition-all active:translate-y-[2px] active:border-b hover:bg-amber-100 sm:w-auto"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                {tr.addIngToShopping} ({servings} {tr.servingsShort})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setKeepAwake((v) => !v)}
              aria-pressed={keepAwake}
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-b-[3px] px-4 py-2.5 text-sm font-bold transition-all active:translate-y-[2px] active:border-b sm:w-auto ${
                keepAwake
                  ? 'border-[#D97706] border-b-[#B45309] bg-amber-100 text-amber-950 shadow-soft'
                  : 'border-linen-200 border-b-linen-300 bg-white text-espresso-600 hover:bg-linen-100'
              }`}
            >
              <Lightbulb
                className={`h-4 w-4 shrink-0 ${
                  keepAwake ? 'fill-[#D97706] text-[#B45309]' : 'text-espresso-600'
                }`}
              />
              <span>{keepAwake ? tr.wakeLockOn : tr.wakeLockOff}</span>
            </button>

            <button
              type="button"
              onClick={handleShareRecipe}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-linen-200 border-b-[3px] border-b-linen-300 bg-white px-4 py-2.5 text-sm font-bold text-espresso-800 transition-all active:translate-y-[2px] active:border-b hover:bg-linen-100 sm:w-auto"
            >
              <Share2 className="h-4 w-4 shrink-0 text-terracotta-500" />
              <span>{tr.shareRecipe}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Основна двоколонкова секція: Інгредієнти + Кроки приготування */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Інгредієнти у стилі кулінарного блокнота в горизонтальну лінійку з великими чекбоксами */}
        <section className="craft-notebook relative h-fit overflow-hidden rounded-3xl border border-linen-200 border-b-[4px] border-b-linen-300 shadow-card lg:col-span-5">
          {/* Верхній декоративний корінець блокнота */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-terracotta-200/80 bg-linen-100/80 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-espresso-900 sm:text-2xl">
                {tr.ingredients}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-espresso-600">
                {tr.addedCount(checkedIngredientsCount, recipe.ingredients.length)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {servings !== baseServings && (
                <button
                  type="button"
                  onClick={() => setServings(baseServings)}
                  title={lang === 'en' ? 'Reset base servings' : 'Повернути базову кількість порцій'}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                >
                  ×{Math.round(scaleRatio * 100) / 100}
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
              {checkedIngredientsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIngredients({})}
                  className="rounded-xl px-2.5 py-1.5 text-xs font-bold text-terracotta-600 hover:bg-terracotta-50"
                >
                  {tr.reset}
                </button>
              )}
            </div>
          </div>

          {/* Лінійований аркуш блокнота із полями та великими зручними чекбоксами */}
          <div className="px-4 py-2 sm:px-5">
            <ul className="craft-notebook-margin pl-3">
              {recipe.ingredients.map((ing) => {
                const isChecked = !!checkedIngredients[ing.id];
                const scaledAmount = scaleIngredientAmount(
                  ing.amount,
                  baseServings,
                  servings
                );
                const measure = [scaledAmount, translateUnit(ing.unit, lang)]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <li key={ing.id}>
                    <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl px-1.5 py-2.5 transition-colors hover:bg-amber-50/40">
                      <div className="flex items-center gap-3.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleIngredient(ing.id)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all ${
                            isChecked
                              ? 'border-[#D97706] bg-[#D97706] text-white shadow-sm'
                              : 'border-[#D97706]/60 bg-white/90 hover:border-[#C2410C]'
                          }`}
                        >
                          {isChecked && <Check className="h-4 w-4 stroke-[3]" />}
                        </span>
                        <span
                          className={`text-sm transition-colors sm:text-base ${
                            isChecked
                              ? 'text-espresso-600/50 line-through'
                              : 'font-semibold text-espresso-900'
                          }`}
                        >
                          {ing.name}
                        </span>
                      </div>
                      {measure && (
                        <span
                          className={`shrink-0 rounded-lg px-2 py-0.5 text-sm font-extrabold transition-colors ${
                            isChecked
                              ? 'text-espresso-600/40 line-through'
                              : 'bg-amber-50/80 text-terracotta-600'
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
          </div>
        </section>

        {/* Покрокове приготування з інтерактивними чекбоксами */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso-900">
                  {tr.stepsTitle}
                </h2>
                <p className="mt-0.5 text-xs text-espresso-600">
                  {tr.stepsProgress(completedStepsCount, recipe.steps.length)}
                  {activeTimersCount > 0 && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      <Timer className="h-3 w-3 shrink-0 text-[#D97706]" />
                      {tr.activeTimersCount(activeTimersCount)}
                    </span>
                  )}
                </p>
              </div>
              {completedStepsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCompletedSteps({})}
                  className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-olive-700 hover:bg-olive-50"
                >
                  {tr.resetSteps}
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
                const detectedSec = detectedStepSeconds[step.id] || 0;
                const timerState = stepTimers[step.id];
                const remainingSec = timerState ? timerState.remaining : detectedSec;
                const isRunning = Boolean(timerState?.running);
                const isFinished = Boolean(timerState?.finished);

                return (
                  <li key={step.id}>
                    <div
                      className={`rounded-2xl border p-4 transition-all ${
                        isFinished
                          ? 'border-terracotta-400 bg-terracotta-50/70 ring-2 ring-terracotta-200'
                          : isDone
                          ? 'border-olive-200 bg-olive-50/60'
                          : 'border-linen-200/80 bg-linen-50/40 hover:border-linen-300'
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3.5">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggleStep(step.id)}
                          className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded-md border-linen-300 accent-olive-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                isDone
                                  ? 'bg-olive-600 text-white'
                                  : 'bg-terracotta-100 text-terracotta-700'
                              }`}
                            >
                              {tr.stepLabel(index + 1)}
                            </span>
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

                      {/* Розумний інтерактивний таймер кроку (авторозпізнаний із тексту або timerMinutes) */}
                      {detectedSec > 0 && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-linen-200 bg-white/95 px-3 py-2 shadow-sm">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                isFinished
                                  ? 'animate-bounce bg-terracotta-500 text-white'
                                  : isRunning
                                  ? 'bg-[#D97706] text-white'
                                  : 'bg-amber-50 text-[#D97706]'
                              }`}
                            >
                              {isFinished ? (
                                <BellRing className="h-4 w-4 shrink-0" />
                              ) : (
                                <Timer className="h-4 w-4 shrink-0" />
                              )}
                            </span>
                            <span
                              className={`font-mono text-base font-extrabold tracking-tight ${
                                isFinished
                                  ? 'text-terracotta-600'
                                  : isRunning
                                  ? 'text-[#B45309]'
                                  : 'text-espresso-900'
                              }`}
                            >
                              {formatCountdown(remainingSec)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                toggleStepTimer(step.id, index + 1, detectedSec)
                              }
                              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-b-2 px-3 py-1.5 text-xs font-bold text-white transition-all active:translate-y-[1px] active:border-b ${
                                isRunning
                                  ? 'border-b-[#92400E] bg-[#D97706] hover:bg-[#B45309]'
                                  : 'border-b-terracotta-700 bg-terracotta-500 hover:bg-terracotta-600'
                              }`}
                            >
                              {isRunning ? (
                                <>
                                  <Pause className="h-3.5 w-3.5 shrink-0" />
                                  <span>{tr.pause}</span>
                                </>
                              ) : (
                                <>
                                  <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                                  <span>{tr.start}</span>
                                </>
                              )}
                            </button>

                            {(remainingSec !== detectedSec || isFinished) && (
                              <button
                                type="button"
                                onClick={() =>
                                  resetStepTimer(step.id, index + 1, detectedSec)
                                }
                                title={tr.reset}
                                aria-label={tr.reset}
                                className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-linen-200 border-b-2 border-b-linen-300 bg-linen-50 text-espresso-700 transition-all active:translate-y-[1px] hover:bg-linen-100"
                              >
                                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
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
                    {tr.chefsSecret}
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

      {/* Яскраве спливаюче сповіщення про завершення таймера (через портал у body, щоб завжди було зверху екрана) */}
      {timerAlerts.length > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="alert"
            className="fixed inset-x-3 top-[calc(4.5rem+env(safe-area-inset-top,0px))] z-[60] mx-auto max-w-md space-y-2"
          >
            {timerAlerts.map((alert) => (
              <div
                key={alert.id}
                className="animate-fade-up flex items-center justify-between gap-3 rounded-2xl border-2 border-[#D97706] bg-terracotta-500 px-4 py-3 text-white shadow-2xl"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                    <BellRing className="h-5 w-5 animate-bounce" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold leading-tight">
                      {tr.timerFinishedBanner(alert.stepNumber)}
                    </p>
                    <p className="text-xs text-white/90">{tr.timerFinishedSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTimerAlerts((prev) => prev.filter((a) => a.id !== alert.id))
                  }
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-terracotta-600 shadow-sm hover:bg-linen-100"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{tr.dismissAlert}</span>
                </button>
              </div>
            ))}
          </div>,
          document.body
        )}
    </article>
  );
}
