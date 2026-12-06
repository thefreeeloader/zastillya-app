import React, { useState, useMemo } from 'react';
import {
  UtensilsCrossed,
  ShoppingBag,
  Users,
  Calendar,
  Plus,
  Minus,
  Trash2,
  Check,
  Copy,
  Clock,
  Sparkles,
  CheckCheck,
  X,
} from 'lucide-react';
import RecipeCover from './RecipeCover';
import {
  buildUnifiedShoppingList,
  pluralize,
  copyTextToClipboard,
} from '../utils/formatters';
import {
  t,
  translateCategory,
  translateUnit,
  formatCookTimeLocale,
} from '../utils/i18n';

export default function FeastAndShoppingView({
  recipes,
  feastMenu,
  setFeastMenu,
  recipeShoppingEntries,
  setRecipeShoppingEntries,
  manualShoppingItems,
  setManualShoppingItems,
  checkedShoppingKeys,
  setCheckedShoppingKeys,
  onOpenRecipe,
  onNotify,
  lang = 'uk',
}) {
  const tr = t(lang);
  const [mobilePanel, setMobilePanel] = useState('shopping'); // 'shopping' | 'feast'
  const [showDishPicker, setShowDishPicker] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Об'єднаний список інгредієнтів зі святкового меню та доданих рецептів
  const mergedIngredients = useMemo(
    () =>
      buildUnifiedShoppingList(
        feastMenu.items,
        recipes,
        recipeShoppingEntries
      ),
    [feastMenu.items, recipes, recipeShoppingEntries]
  );

  // Окремо додані рецепти (які не входять у святкове меню)
  const standaloneAddedRecipes = useMemo(() => {
    const feastIds = new Set(feastMenu.items.map((i) => i.recipeId));
    return recipeShoppingEntries.filter((e) => !feastIds.has(e.recipeId));
  }, [feastMenu.items, recipeShoppingEntries]);

  // Обрані рецепти у святковому меню
  const plannedDishes = useMemo(() => {
    return feastMenu.items
      .map((entry) => {
        const recipe = recipes.find((r) => r.id === entry.recipeId);
        return recipe ? { ...entry, recipe } : null;
      })
      .filter(Boolean);
  }, [feastMenu.items, recipes]);

  const availableToAdd = useMemo(() => {
    const selectedIds = new Set(feastMenu.items.map((i) => i.recipeId));
    return recipes.filter((r) => !selectedIds.has(r.id));
  }, [recipes, feastMenu.items]);

  const totalCookMinutes = useMemo(
    () =>
      plannedDishes.reduce(
        (sum, d) => sum + (Number(d.recipe.cookTime) || 0),
        0
      ),
    [plannedDishes]
  );

  const totalShoppingCount =
    mergedIngredients.length + manualShoppingItems.length;
  const checkedCount =
    mergedIngredients.filter((i) => checkedShoppingKeys[`auto:${i.key}`])
      .length + manualShoppingItems.filter((i) => i.checked).length;

  const updateDishServings = (recipeId, delta) => {
    setFeastMenu((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.recipeId === recipeId
          ? {
              ...item,
              servings: Math.max(1, Math.min(40, item.servings + delta)),
            }
          : item
      ),
    }));
  };

  const removeDishFromFeast = (recipeId) => {
    setFeastMenu((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.recipeId !== recipeId),
    }));
  };

  const addDishToFeast = (recipe) => {
    setFeastMenu((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { recipeId: recipe.id, servings: prev.guests || recipe.servings || 4 },
      ],
    }));
    onNotify(
      lang === 'en'
        ? `"${recipe.title}" added to feast menu`
        : `«${recipe.title}» додано у святкове меню`
    );
  };

  const syncAllServingsToGuests = () => {
    const guests = Math.max(1, Number(feastMenu.guests) || 4);
    setFeastMenu((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, servings: guests })),
    }));
    onNotify(
      lang === 'en'
        ? `Scaled all dishes for ${guests} ${guests === 1 ? 'guest' : 'guests'}`
        : `Усі страви перераховано на ${guests} ${pluralize(guests, [
            'гостя',
            'гостей',
            'гостей',
          ])}`
    );
  };

  const toggleMergedItemCheck = (key) => {
    const fullKey = `auto:${key}`;
    setCheckedShoppingKeys((prev) => ({ ...prev, [fullKey]: !prev[fullKey] }));
  };

  const removeStandaloneRecipeEntry = (recipeId) => {
    setRecipeShoppingEntries((prev) =>
      prev.filter((entry) => entry.recipeId !== recipeId)
    );
  };

  const handleAddManualItem = (e) => {
    e.preventDefault();
    const trimmed = newItemName.trim();
    if (!trimmed) return;
    setManualShoppingItems((prev) => [
      {
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        amount: newItemAmount.trim(),
        unit: '',
        source: lang === 'en' ? 'Household & extra items' : 'Побутові та додаткові товари',
        checked: false,
      },
      ...prev,
    ]);
    setNewItemName('');
    setNewItemAmount('');
  };

  const toggleManualItem = (id) => {
    setManualShoppingItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const deleteManualItem = (id) => {
    setManualShoppingItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearPurchased = () => {
    setManualShoppingItems((prev) => prev.filter((i) => !i.checked));
    setCheckedShoppingKeys({});
    onNotify(
      lang === 'en'
        ? 'Cleared purchased items'
        : 'Куплені позначки та придбані товари очищено'
    );
  };

  const clearEntireList = () => {
    setManualShoppingItems([]);
    setRecipeShoppingEntries([]);
    setCheckedShoppingKeys({});
    setFeastMenu((prev) => ({ ...prev, items: [] }));
    setConfirmClearAll(false);
    onNotify(
      lang === 'en'
        ? 'Shopping list cleared'
        : 'Список покупок повністю очищено'
    );
  };

  const copyShoppingList = async () => {
    const lines = [];
    lines.push(
      feastMenu.title
        ? `🛒 ${tr.shoppingList} — ${feastMenu.title}`
        : `🛒 ${tr.shoppingList} (${tr.appName})`
    );
    lines.push('');

    if (mergedIngredients.length > 0) {
      lines.push(`${tr.recipeProducts}:`);
      mergedIngredients.forEach((item) => {
        const done = checkedShoppingKeys[`auto:${item.key}`];
        const measure = [item.displayAmount, translateUnit(item.unit, lang)]
          .filter(Boolean)
          .join(' ');
        lines.push(
          `${done ? '✅' : '⬜'} ${item.name}${measure ? ` — ${measure}` : ''}`
        );
      });
    }

    if (manualShoppingItems.length > 0) {
      if (mergedIngredients.length > 0) lines.push('');
      lines.push(`${tr.householdProducts}:`);
      manualShoppingItems.forEach((item) => {
        const measure = [item.amount, translateUnit(item.unit, lang)]
          .filter(Boolean)
          .join(' ');
        lines.push(
          `${item.checked ? '✅' : '⬜'} ${item.name}${
            measure ? ` — ${measure}` : ''
          }`
        );
      });
    }

    const copied = await copyTextToClipboard(lines.join('\n'));
    if (copied) {
      onNotify(
        lang === 'en' ? 'Shopping list copied!' : 'Список покупок скопійовано!'
      );
    } else {
      onNotify(
        lang === 'en'
          ? 'Could not copy shopping list'
          : 'Не вдалося скопіювати список'
      );
    }
  };

  return (
    <div className="animate-fade-up space-y-6 pb-8">
      {/* Шапка планування застілля */}
      <section className="rounded-3xl border border-linen-200 bg-gradient-to-br from-white via-linen-50 to-olive-50/60 p-5 shadow-soft sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex-1 space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-olive-100 px-3 py-1 text-xs font-semibold text-olive-700">
              <Sparkles className="h-3.5 w-3.5" />
              {tr.feastPlannerBadge}
            </div>
            <input
              type="text"
              value={feastMenu.title}
              onChange={(e) =>
                setFeastMenu((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder={tr.feastTitlePlaceholder}
              className="w-full bg-transparent font-serif text-xl font-bold text-espresso-900 placeholder:text-espresso-600/40 focus:outline-none sm:text-3xl"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Дата */}
            <label className="flex items-center gap-2 rounded-2xl border border-linen-200 bg-white px-3.5 py-2 text-xs font-medium text-espresso-700">
              <Calendar className="h-4 w-4 text-terracotta-500" />
              <input
                type="date"
                value={feastMenu.date || ''}
                onChange={(e) =>
                  setFeastMenu((prev) => ({ ...prev, date: e.target.value }))
                }
                className="bg-transparent text-sm font-semibold text-espresso-900 focus:outline-none"
              />
            </label>

            {/* Гості */}
            <div className="flex items-center gap-2 rounded-2xl border border-linen-200 bg-white px-3.5 py-2">
              <Users className="h-4 w-4 text-olive-600" />
              <span className="text-xs font-medium text-espresso-600">
                {tr.guests}
              </span>
              <button
                type="button"
                aria-label={lang === 'en' ? 'Decrease guests' : 'Зменшити кількість гостей'}
                onClick={() =>
                  setFeastMenu((prev) => ({
                    ...prev,
                    guests: Math.max(1, (prev.guests || 4) - 1),
                  }))
                }
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-linen-100 text-espresso-800 hover:bg-linen-200"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[20px] text-center text-sm font-bold text-espresso-900">
                {feastMenu.guests || 4}
              </span>
              <button
                type="button"
                aria-label={lang === 'en' ? 'Increase guests' : 'Збільшити кількість гостей'}
                onClick={() =>
                  setFeastMenu((prev) => ({
                    ...prev,
                    guests: Math.min(50, (prev.guests || 4) + 1),
                  }))
                }
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-linen-100 text-espresso-800 hover:bg-linen-200"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {plannedDishes.length > 0 && (
              <button
                type="button"
                onClick={syncAllServingsToGuests}
                className="rounded-2xl bg-olive-600 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-olive-700"
              >
                {tr.scaleForGuests}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Перемикач вкладок на мобільних */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-linen-200 bg-white p-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePanel('shopping')}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
            mobilePanel === 'shopping'
              ? 'bg-terracotta-500 text-white'
              : 'text-espresso-700'
          }`}
        >
          <ShoppingBag className="h-4 w-4 shrink-0" />
          <span>
            {tr.navFeastShort} ({totalShoppingCount - checkedCount})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('feast')}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
            mobilePanel === 'feast'
              ? 'bg-espresso-900 text-white'
              : 'text-espresso-700'
          }`}
        >
          <UtensilsCrossed className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'en' ? 'Menu' : 'Меню'} ({plannedDishes.length})
          </span>
        </button>
      </div>

      {/* Двоколонкова сітка: Список покупок + Святкове меню */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Список покупок (7 колонок на десктопі) */}
        <section
          className={`space-y-4 lg:order-2 lg:col-span-7 ${
            mobilePanel === 'shopping' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-espresso-900 sm:text-2xl">
                  {tr.shoppingList}
                </h2>
                <p className="mt-0.5 text-xs text-espresso-600">
                  {tr.shoppingSub}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {totalShoppingCount > 0 && (
                  <button
                    type="button"
                    onClick={copyShoppingList}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-linen-200 bg-linen-50 px-3 py-2 text-xs font-semibold text-espresso-800 hover:bg-linen-100"
                  >
                    <Copy className="h-3.5 w-3.5 text-terracotta-500" />
                    {tr.copy}
                  </button>
                )}
                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={clearPurchased}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-olive-200 bg-olive-50 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-100"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    {tr.clearBought}
                  </button>
                )}
                {totalShoppingCount > 0 && !confirmClearAll && (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {tr.clearList}
                  </button>
                )}
              </div>
            </div>

            {confirmClearAll && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5">
                <span className="text-xs font-semibold text-rose-800">
                  {tr.clearListConfirm}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearEntireList}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    {tr.yesClear}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-espresso-700"
                  >
                    {tr.cancel}
                  </button>
                </div>
              </div>
            )}

            {/* Окремо додані рецепти зі сторінки рецепта */}
            {standaloneAddedRecipes.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-espresso-600">
                  {tr.addedRecipes}
                </span>
                {standaloneAddedRecipes.map((entry) => (
                  <span
                    key={entry.recipeId}
                    className="inline-flex items-center gap-1.5 rounded-full border border-terracotta-200 bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-700"
                  >
                    <span>
                      {entry.recipeTitle} ({entry.servings} {tr.servingsShort})
                    </span>
                    <button
                      type="button"
                      onClick={() => removeStandaloneRecipeEntry(entry.recipeId)}
                      title={tr.delete}
                      className="rounded-full p-0.5 hover:bg-terracotta-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Прогрес покупок */}
            {totalShoppingCount > 0 && (
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-espresso-600">
                  <span>{tr.boughtCount(checkedCount, totalShoppingCount)}</span>
                  <span>
                    {Math.round((checkedCount / totalShoppingCount) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-linen-100">
                  <div
                    className="h-full rounded-full bg-olive-600 transition-all duration-300"
                    style={{
                      width: `${(checkedCount / totalShoppingCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Додати побутові або інші товари вручну */}
            <form
              onSubmit={handleAddManualItem}
              className="mt-5 flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder={tr.householdPlaceholder}
                className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none sm:flex-1"
              />
              <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                <input
                  type="text"
                  value={newItemAmount}
                  onChange={(e) => setNewItemAmount(e.target.value)}
                  placeholder={tr.qtyPlaceholder}
                  className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none sm:w-28"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-terracotta-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-terracotta-600"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>{tr.addBtn}</span>
                </button>
              </div>
            </form>

            {/* Список продуктів */}
            {totalShoppingCount === 0 ? (
              <div className="mt-6 rounded-2xl bg-linen-50 p-8 text-center">
                <ShoppingBag className="mx-auto h-9 w-9 text-linen-300" />
                <p className="mt-2 text-sm font-semibold text-espresso-800">
                  {tr.shoppingEmptyTitle}
                </p>
                <p className="mt-1 text-xs text-espresso-600">
                  {tr.shoppingEmptySub}
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Об'єднані продукти з рецептів */}
                {mergedIngredients.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-olive-700">
                      {tr.recipeProducts} ({mergedIngredients.length})
                    </h3>
                    <ul className="divide-y divide-linen-100">
                      {mergedIngredients.map((item) => {
                        const checked =
                          !!checkedShoppingKeys[`auto:${item.key}`];
                        const measure = [
                          item.displayAmount,
                          translateUnit(item.unit, lang),
                        ]
                          .filter(Boolean)
                          .join(' ');
                        return (
                          <li key={item.key}>
                            <button
                              type="button"
                              onClick={() => toggleMergedItemCheck(item.key)}
                              className="flex w-full items-start justify-between gap-3 rounded-xl px-1.5 py-2.5 text-left transition-colors hover:bg-linen-50/80"
                            >
                              <div className="flex items-start gap-3">
                                <span
                                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                    checked
                                      ? 'border-olive-600 bg-olive-600 text-white'
                                      : 'border-linen-300 bg-white'
                                  }`}
                                >
                                  {checked && <Check className="h-3.5 w-3.5" />}
                                </span>
                                <div>
                                  <p
                                    className={`text-sm font-medium sm:text-base ${
                                      checked
                                        ? 'text-espresso-600/50 line-through'
                                        : 'text-espresso-900'
                                    }`}
                                  >
                                    {item.name}
                                  </p>
                                  {item.sources.length > 0 && (
                                    <p className="text-[11px] text-espresso-600/75">
                                      {item.sources.join(' · ')}
                                    </p>
                                  )}
                                </div>
                              </div>
                              {measure && (
                                <span
                                  className={`shrink-0 text-sm font-bold ${
                                    checked
                                      ? 'text-espresso-600/40 line-through'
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
                  </div>
                )}

                {/* Побутові та додаткові товари */}
                {manualShoppingItems.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-terracotta-700">
                      {tr.householdProducts} ({manualShoppingItems.length})
                    </h3>
                    <ul className="divide-y divide-linen-100">
                      {manualShoppingItems.map((item) => {
                        const measure = [item.amount, item.unit]
                          .filter(Boolean)
                          .join(' ');
                        return (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2 py-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => toggleManualItem(item.id)}
                              className="flex flex-1 items-start gap-3 text-left"
                            >
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  item.checked
                                    ? 'border-olive-600 bg-olive-600 text-white'
                                    : 'border-linen-300 bg-white'
                                }`}
                              >
                                {item.checked && (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                              </span>
                              <div>
                                <p
                                  className={`text-sm font-medium sm:text-base ${
                                    item.checked
                                      ? 'text-espresso-600/50 line-through'
                                      : 'text-espresso-900'
                                  }`}
                                >
                                  {item.name}
                                </p>
                                {item.source && (
                                  <p className="text-[11px] text-espresso-600/75">
                                    {item.source}
                                  </p>
                                )}
                              </div>
                            </button>

                            <div className="flex items-center gap-2">
                              {measure && (
                                <span
                                  className={`text-sm font-bold ${
                                    item.checked
                                      ? 'text-espresso-600/40 line-through'
                                      : 'text-terracotta-600'
                                  }`}
                                >
                                  {measure}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteManualItem(item.id)}
                                className="rounded-lg p-1 text-espresso-600/60 hover:bg-rose-50 hover:text-rose-600"
                                title={tr.delete}
                                aria-label={tr.delete}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Святкове меню (5 колонок на десктопі) */}
        <section
          className={`space-y-4 lg:order-1 lg:col-span-5 ${
            mobilePanel === 'feast' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-espresso-900">
                {tr.feastMenu}
              </h2>
              <p className="text-xs text-espresso-600">
                {lang === 'en'
                  ? `${plannedDishes.length} ${plannedDishes.length === 1 ? 'dish' : 'dishes'}`
                  : `${plannedDishes.length} ${pluralize(plannedDishes.length, ['страва', 'страви', 'страв'])}`}
                {totalCookMinutes > 0 && (
                  <>
                    {' '}
                    · {lang === 'en' ? 'total' : 'загальний час'} ~
                    {formatCookTimeLocale(totalCookMinutes, lang)}
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDishPicker((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-50 px-3 py-2 text-xs font-semibold text-terracotta-700 hover:bg-terracotta-100"
            >
              <Plus className="h-3.5 w-3.5" />
              {tr.addDish}
            </button>
          </div>

          {/* Вибір страв з книги рецептів */}
          {showDishPicker && (
            <div className="rounded-2xl border border-terracotta-200 bg-terracotta-50/50 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-terracotta-700">
                  {tr.chooseDish}
                </span>
                <button
                  type="button"
                  onClick={() => setShowDishPicker(false)}
                  className="text-xs font-semibold text-espresso-600 hover:text-espresso-900"
                >
                  {tr.close}
                </button>
              </div>
              {availableToAdd.length === 0 ? (
                <p className="text-xs text-espresso-600">
                  {tr.allDishesAdded}
                </p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {availableToAdd.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => addDishToFeast(r)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl bg-white p-2.5 text-left shadow-sm transition-colors hover:bg-linen-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-espresso-900">
                          {r.title}
                        </p>
                        <p className="text-[11px] text-espresso-600">
                          {translateCategory(r.category, lang)} ·{' '}
                          {formatCookTimeLocale(r.cookTime, lang)}
                        </p>
                      </div>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-olive-100 text-olive-700">
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Список обраних страв */}
          {plannedDishes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-linen-300 bg-white/70 p-8 text-center">
              <UtensilsCrossed className="mx-auto h-9 w-9 text-linen-300" />
              <h3 className="mt-3 font-serif text-lg font-bold text-espresso-900">
                {tr.menuEmptyTitle}
              </h3>
              <p className="mt-1 text-sm text-espresso-600">
                {tr.menuEmptySub}
              </p>
              <button
                type="button"
                onClick={() => setShowDishPicker(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-terracotta-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-terracotta-600"
              >
                <Plus className="h-4 w-4" />
                {tr.pickDishes}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {plannedDishes.map(({ recipe, servings }) => (
                <div
                  key={recipe.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-linen-200 bg-white p-3 shadow-soft"
                >
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                  >
                    <RecipeCover
                      image={recipe.image}
                      title={recipe.title}
                      category={recipe.category}
                      className="h-full w-full"
                    />
                  </button>

                  <div className="min-w-0 flex-1 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="block w-full truncate text-left font-serif text-base font-bold text-espresso-900 hover:text-terracotta-600"
                    >
                      {recipe.title}
                    </button>
                    <div className="mt-1 flex items-center gap-2.5 text-xs text-espresso-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-terracotta-500" />
                        {formatCookTimeLocale(recipe.cookTime, lang)}
                      </span>
                      <span>· {translateCategory(recipe.category, lang)}</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center gap-1.5 rounded-xl bg-linen-100 px-2 py-1">
                        <button
                          type="button"
                          aria-label={lang === 'en' ? 'Decrease servings' : 'Зменшити кількість порцій'}
                          onClick={() => updateDishServings(recipe.id, -1)}
                          className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-espresso-800 shadow-sm hover:bg-linen-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-1 text-xs font-semibold text-espresso-900">
                          {servings} {tr.servingsShort}
                        </span>
                        <button
                          type="button"
                          aria-label={lang === 'en' ? 'Increase servings' : 'Збільшити кількість порцій'}
                          onClick={() => updateDishServings(recipe.id, 1)}
                          className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-espresso-800 shadow-sm hover:bg-linen-50"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeDishFromFeast(recipe.id)}
                        title={lang === 'en' ? 'Remove from menu' : 'Прибрати з меню'}
                        aria-label={lang === 'en' ? 'Remove from menu' : 'Прибрати з меню'}
                        className="rounded-lg p-1.5 text-espresso-600 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
