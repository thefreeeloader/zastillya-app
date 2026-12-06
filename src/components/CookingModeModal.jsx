import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Check,
  ListChecks,
} from 'lucide-react';
import {
  scaleIngredientAmount,
  extractStepDurationSeconds,
  formatCountdown,
  triggerTimerAlarm,
} from '../utils/formatters';
import { t, translateUnit } from '../utils/i18n';

export default function CookingModeModal({
  recipe,
  servings,
  onClose,
  lang = 'uk',
}) {
  const tr = t(lang);
  const steps = recipe.steps || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);

  const currentStep = steps[currentIndex] || { text: '', timerMinutes: 0 };
  const initialSeconds = extractStepDurationSeconds(currentStep);

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  useEffect(() => {
    const detected = extractStepDurationSeconds(steps[currentIndex]);
    setSecondsLeft(detected);
    setTimerRunning(false);
    setTimerFinished(false);
  }, [currentIndex, steps]);

  // Чистий 1-секундний інтервал (без побічних ефектів у state updater та без перестворення щосекунди)
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // Реакція на завершення таймера (сумісно з React 18): звук + вібрація
  useEffect(() => {
    if (timerRunning && secondsLeft === 0) {
      setTimerRunning(false);
      setTimerFinished(true);
      triggerTimerAlarm();
    }
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && currentIndex < steps.length - 1) {
        setCurrentIndex((i) => i + 1);
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, steps.length, onClose]);

  const progressPercent = steps.length
    ? Math.round(((currentIndex + 1) / steps.length) * 100)
    : 100;

  return (
    <div className="fixed inset-0 z-50 flex w-full max-w-full flex-col overflow-x-hidden bg-linen-50 text-espresso-900">
      {/* Верхня панель із safe-area-inset-top */}
      <div className="pt-safe border-b border-linen-200 bg-white">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-500">
              {tr.cookingMode}
            </p>
            <h2 className="truncate font-serif text-lg font-bold text-espresso-900 sm:text-xl">
              {recipe.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIngredients((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                showIngredients
                  ? 'border-olive-600 bg-olive-600 text-white'
                  : 'border-linen-200 bg-linen-50 text-espresso-800 hover:bg-linen-100'
              }`}
            >
              <ListChecks className="h-4 w-4 shrink-0" />
              <span>{tr.ingredients}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={tr.close}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-linen-200 bg-white text-espresso-700 hover:bg-linen-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Смуга прогресу */}
      <div className="h-1.5 w-full bg-linen-200">
        <div
          className="h-full bg-terracotta-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Основний контент */}
      <div className="relative flex flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-col justify-center px-5 py-8 sm:px-8">
          <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-terracotta-50 px-3.5 py-1 text-xs font-semibold text-terracotta-700">
            {tr.stepOf(currentIndex + 1, steps.length)}
          </div>

          <p className="font-serif text-2xl font-semibold leading-relaxed text-espresso-900 sm:text-3xl sm:leading-relaxed">
            {currentStep.text}
          </p>

          {/* Вбудований кухонний таймер */}
          <div className="mt-8 rounded-3xl border border-linen-200 bg-white p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                    timerFinished
                      ? 'bg-olive-600 text-white'
                      : 'bg-terracotta-50 text-terracotta-600'
                  }`}
                >
                  <Timer className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-espresso-600">
                    {timerFinished ? tr.timerDone : tr.timerTitle}
                  </p>
                  <p className="font-mono text-2xl font-bold tracking-tight text-espresso-900">
                    {formatCountdown(secondsLeft)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {secondsLeft === 0 && !timerRunning && (
                  <>
                    {[3, 5, 10, 15].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSecondsLeft(m * 60);
                          setTimerFinished(false);
                        }}
                        className="rounded-xl border border-linen-200 bg-linen-50 px-2.5 py-1.5 text-xs font-semibold text-espresso-700 hover:bg-linen-100"
                      >
                        +{m} {lang === 'en' ? 'min' : 'хв'}
                      </button>
                    ))}
                  </>
                )}

                {secondsLeft > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTimerFinished(false);
                      setTimerRunning((r) => !r);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-terracotta-600"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-4 w-4" />
                        {tr.pause}
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        {tr.start}
                      </>
                    )}
                  </button>
                )}

                {(secondsLeft !== initialSeconds || timerFinished) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerFinished(false);
                      setSecondsLeft(initialSeconds);
                    }}
                    title={tr.reset}
                    aria-label={tr.reset}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-linen-200 text-espresso-700 hover:bg-linen-100"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Бокова панель інгредієнтів */}
        {showIngredients && (
          <aside className="fixed inset-y-0 right-0 top-[calc(4.25rem+env(safe-area-inset-top,0px))] z-20 w-full max-w-sm overflow-y-auto border-l border-linen-200 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-espresso-900">
                {tr.ingredients} ({servings} {tr.servingsShort})
              </h3>
              <button
                type="button"
                onClick={() => setShowIngredients(false)}
                aria-label={tr.close}
                className="rounded-lg p-1 text-espresso-600 hover:bg-linen-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-2.5">
              {recipe.ingredients.map((ing) => {
                const amount = scaleIngredientAmount(
                  ing.amount,
                  recipe.servings,
                  servings
                );
                return (
                  <li
                    key={ing.id}
                    className="flex items-baseline justify-between gap-3 border-b border-linen-100 pb-2 text-sm"
                  >
                    <span className="text-espresso-800">{ing.name}</span>
                    <span className="shrink-0 font-semibold text-terracotta-600">
                      {[amount, translateUnit(ing.unit, lang)]
                        .filter(Boolean)
                        .join(' ')}
                    </span>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </div>

      {/* Нижні кнопки навігації по кроках із safe-area-inset-bottom */}
      <div className="pb-safe border-t border-linen-200 bg-white px-4 pt-3 sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-linen-200 px-4 py-3 text-sm font-semibold text-espresso-800 transition-colors hover:bg-linen-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span>{tr.back}</span>
          </button>

          {currentIndex < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => i + 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-espresso-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-espresso-800"
            >
              <span>{tr.nextStep}</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-olive-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-olive-700"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{tr.finishCooking}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
