import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  X,
  Plus,
  ArrowUpDown,
  RotateCcw,
  Sparkles,
  Link2,
} from 'lucide-react';
import Navigation from './components/Navigation';
import RecipeCard from './components/RecipeCard';
import RecipeDetailPage from './components/RecipeDetailPage';
import RecipeForm from './components/RecipeForm';
import FeastAndShoppingView from './components/FeastAndShoppingView';
import SettingsModal from './components/SettingsModal';
import ImportRecipeModal from './components/ImportRecipeModal';
import {
  CATEGORIES,
  CATEGORY_THEMES,
  INITIAL_RECIPES,
  INITIAL_FEAST_MENU,
  normalizeSavedRecipes,
} from './data/initialRecipes';
import { useLocalStorage } from './hooks/useLocalStorage';
import { buildUnifiedShoppingList } from './utils/formatters';
import { GEMINI_KEY_STORAGE } from './utils/recipeImporter';
import {
  t,
  translateCategory,
  formatRecipesCountLocale,
} from './utils/i18n';

export default function App() {
  // Автоматичне збереження усіх даних у localStorage
  const [recipes, setRecipes] = useLocalStorage(
    'zastillia_recipes_v1',
    INITIAL_RECIPES
  );
  const [feastMenu, setFeastMenu] = useLocalStorage(
    'zastillia_feast_v1',
    INITIAL_FEAST_MENU
  );
  const [recipeShoppingEntries, setRecipeShoppingEntries] = useLocalStorage(
    'zastillia_shopping_recipes_v1',
    []
  );
  const [manualShoppingItems, setManualShoppingItems] = useLocalStorage(
    'zastillia_shopping_manual_v1',
    []
  );
  const [checkedShoppingKeys, setCheckedShoppingKeys] = useLocalStorage(
    'zastillia_shopping_checked_v1',
    {}
  );
  const [theme, setTheme] = useLocalStorage('zastillia_theme_v1', 'light');
  const [lang, setLang] = useLocalStorage('zastillia_lang_v1', 'uk');
  const [geminiApiKey, setGeminiApiKey] = useLocalStorage(
    GEMINI_KEY_STORAGE,
    ''
  );
  const tr = t(lang);

  // Синхронізація теми оформлення з DOM та кольором статус-бара
  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#151210' : '#C2410C');
    }
  }, [theme]);

  // Синхронізація мови з <html lang> та заголовком сторінки
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'uk';
    document.title = t(lang).docTitle;
  }, [lang]);

  // Автоматичне прокручування активного поля вводу при відкритті екранної клавіатури Android
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    let lastHeight = vv.height;
    const handleViewportResize = () => {
      const keyboardOpened = vv.height < lastHeight - 80;
      lastHeight = vv.height;
      if (!keyboardOpened) return;
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT')
      ) {
        setTimeout(() => {
          try {
            active.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch {
            active.scrollIntoView();
          }
        }, 120);
      }
    };
    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  // М'яка міграція категорій, одиниць та калорійності для раніше збережених даних
  useEffect(() => {
    setRecipes((prev) => {
      const normalized = normalizeSavedRecipes(prev);
      const changed = JSON.stringify(normalized) !== JSON.stringify(prev);
      return changed ? normalized : prev;
    });
  }, [setRecipes]);

  // Стан інтерфейсу
  const [activeTab, setActiveTab] = useState('recipes'); // 'recipes' | 'add' | 'feast'
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [importedDraft, setImportedDraft] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Фільтри головного екрана
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'fastest' | 'title'

  // Сповіщення (Toast)
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const notify = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) || null,
    [recipes, selectedRecipeId]
  );

  const feastRecipeIds = useMemo(
    () => new Set(feastMenu.items.map((item) => item.recipeId)),
    [feastMenu.items]
  );

  const matchesCategory = (recipe, catId) => {
    if (catId === 'all') return true;
    if (catId === 'Святковий стіл') {
      return (
        recipe.category === 'Святковий стіл' ||
        Boolean(recipe.isFestive) ||
        feastRecipeIds.has(recipe.id)
      );
    }
    return recipe.category === catId;
  };

  // Підрахунок некуплених товарів для бейджа в навігації
  const remainingShoppingCount = useMemo(() => {
    const merged = buildUnifiedShoppingList(
      feastMenu.items,
      recipes,
      recipeShoppingEntries
    );
    const uncheckedAuto = merged.filter(
      (i) => !checkedShoppingKeys[`auto:${i.key}`]
    ).length;
    const uncheckedManual = manualShoppingItems.filter((i) => !i.checked).length;
    return uncheckedAuto + uncheckedManual;
  }, [
    feastMenu.items,
    recipes,
    recipeShoppingEntries,
    checkedShoppingKeys,
    manualShoppingItems,
  ]);

  // Фільтрація та пошук за назвою страви й інгредієнтами
  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return recipes
      .map((recipe) => {
        const matchedIngredients = q
          ? (recipe.ingredients || [])
              .filter((ing) => ing.name.toLowerCase().includes(q))
              .map((ing) => ing.name)
          : [];
        return { recipe, matchedIngredients };
      })
      .filter(({ recipe, matchedIngredients }) => {
        if (!matchesCategory(recipe, activeCategory)) {
          return false;
        }
        if (onlyFavorites && !recipe.isFavorite) {
          return false;
        }
        if (!q) return true;

        const inTitle = recipe.title.toLowerCase().includes(q);
        const inDesc = (recipe.description || '').toLowerCase().includes(q);
        const inTags = (recipe.tags || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        return inTitle || inDesc || inTags || matchedIngredients.length > 0;
      })
      .sort((a, b) => {
        if (sortBy === 'fastest') {
          return (
            (Number(a.recipe.cookTime) || 0) - (Number(b.recipe.cookTime) || 0)
          );
        }
        if (sortBy === 'title') {
          return a.recipe.title.localeCompare(
            b.recipe.title,
            lang === 'en' ? 'en' : 'uk'
          );
        }
        return (
          new Date(b.recipe.createdAt || 0) - new Date(a.recipe.createdAt || 0)
        );
      });
  }, [recipes, activeCategory, onlyFavorites, searchQuery, sortBy, feastRecipeIds, lang]);

  // Лічильники по категоріях
  const categoryCounts = useMemo(() => {
    const counts = {};
    CATEGORIES.forEach((cat) => {
      counts[cat.id] = recipes.filter((r) => matchesCategory(r, cat.id)).length;
    });
    return counts;
  }, [recipes, feastRecipeIds]);

  // Обробники дій
  const handleTabChange = (tab) => {
    setSelectedRecipeId(null);
    if (tab !== 'add') {
      setEditingRecipe(null);
      setImportedDraft(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportedRecipeDraft = (draft) => {
    setImportModalOpen(false);
    setSelectedRecipeId(null);
    setEditingRecipe(null);
    setImportedDraft({ ...draft, _draftKey: Date.now() });
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(
      draft.parsedBy === 'gemini'
        ? lang === 'en'
          ? 'Recipe extracted by Gemini 2.5 Flash! Review and save.'
          : 'Рецепт розпізнано через Gemini 2.5 Flash! Перевірте поля та збережіть.'
        : lang === 'en'
        ? 'Recipe imported! Review fields and tap "Save recipe".'
        : 'Рецепт зчитано! Перевірте поля та натисніть «Зберегти рецепт»'
    );
  };

  const handleOpenRecipe = (recipe) => {
    setActiveTab('recipes');
    setSelectedRecipeId(recipe.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (recipeId) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === recipeId ? { ...r, isFavorite: !r.isFavorite } : r
      )
    );
  };

  const handleToggleFeast = (recipe, customServings) => {
    const exists = feastRecipeIds.has(recipe.id);
    if (exists) {
      setFeastMenu((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.recipeId !== recipe.id),
      }));
      notify(
        lang === 'en'
          ? `"${recipe.title}" removed from feast menu`
          : `«${recipe.title}» прибрано зі святкового меню`
      );
    } else {
      setFeastMenu((prev) => ({
        ...prev,
        items: [
          ...prev.items,
          {
            recipeId: recipe.id,
            servings: customServings || prev.guests || recipe.servings || 4,
          },
        ],
      }));
      notify(
        lang === 'en'
          ? `"${recipe.title}" added to feast menu`
          : `«${recipe.title}» додано у святкове меню`
      );
    }
  };

  // Додавання інгредієнтів рецепта до єдиного об'єднаного списку покупок
  const handleAddRecipeToShopping = (entry) => {
    // Якщо страва вже є у святковому меню — оновлюємо її порції там, щоб уникнути дублювання
    if (feastRecipeIds.has(entry.recipeId)) {
      setFeastMenu((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.recipeId === entry.recipeId
            ? { ...item, servings: entry.servings }
            : item
        ),
      }));
      return;
    }

    setRecipeShoppingEntries((prev) => {
      const exists = prev.some((e) => e.recipeId === entry.recipeId);
      if (exists) {
        return prev.map((e) => (e.recipeId === entry.recipeId ? entry : e));
      }
      return [...prev, entry];
    });
  };

  const handleSaveRecipe = (savedRecipe) => {
    setRecipes((prev) => {
      const exists = prev.some((r) => r.id === savedRecipe.id);
      if (exists) {
        return prev.map((r) => (r.id === savedRecipe.id ? savedRecipe : r));
      }
      return [savedRecipe, ...prev];
    });
    const wasEditing = Boolean(editingRecipe);
    setEditingRecipe(null);
    setImportedDraft(null);
    setActiveTab('recipes');
    setSelectedRecipeId(savedRecipe.id);
    notify(
      wasEditing
        ? lang === 'en'
          ? `Saved changes to "${savedRecipe.title}"`
          : `Зміни у рецепті «${savedRecipe.title}» збережено`
        : lang === 'en'
        ? `Recipe "${savedRecipe.title}" added to your book!`
        : `Рецепт «${savedRecipe.title}» додано до книги!`
    );
  };

  const handleEditRecipe = (recipe) => {
    setSelectedRecipeId(null);
    setEditingRecipe(recipe);
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRecipe = (recipeId) => {
    const target = recipes.find((r) => r.id === recipeId);
    setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    setFeastMenu((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.recipeId !== recipeId),
    }));
    setRecipeShoppingEntries((prev) =>
      prev.filter((e) => e.recipeId !== recipeId)
    );
    setSelectedRecipeId(null);
    notify(
      lang === 'en'
        ? `Recipe "${target?.title || ''}" deleted`
        : `Рецепт «${target?.title || ''}» видалено`
    );
  };

  const handleResetDemoRecipes = () => {
    setRecipes(INITIAL_RECIPES);
    setFeastMenu(INITIAL_FEAST_MENU);
    setRecipeShoppingEntries([]);
    setCheckedShoppingKeys({});
    notify(
      lang === 'en'
        ? 'Restored 4 starter recipes'
        : 'Відновлено 4 стартові українські рецепти'
    );
  };

  // Експорт бази рецептів у JSON
  const handleExport = () => {
    const payload = {
      app: 'Книга смаків',
      version: 2,
      exportedAt: new Date().toISOString(),
      recipes,
      feastMenu,
      recipeShoppingEntries,
      manualShoppingItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `knyga-smakiv-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify(
      lang === 'en'
        ? 'Recipe backup downloaded (JSON)'
        : 'Резервну копію бази рецептів збережено (JSON)'
    );
  };

  // Імпорт бази рецептів із JSON (додавання або заміна)
  const handleImportFile = (file, mode = 'merge') => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const rawList = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed.recipes)
          ? parsed.recipes
          : null;

        if (!rawList || rawList.length === 0) {
          notify(
            lang === 'en'
              ? 'No recipes found in file'
              : 'У файлі не знайдено рецептів'
          );
          return;
        }

        const importedRecipes = normalizeSavedRecipes(rawList);

        if (mode === 'replace') {
          setRecipes(importedRecipes);
          if (parsed.feastMenu && Array.isArray(parsed.feastMenu.items)) {
            setFeastMenu(parsed.feastMenu);
          }
          if (Array.isArray(parsed.recipeShoppingEntries)) {
            setRecipeShoppingEntries(parsed.recipeShoppingEntries);
          }
          if (Array.isArray(parsed.manualShoppingItems)) {
            setManualShoppingItems(parsed.manualShoppingItems);
          }
          notify(
            lang === 'en'
              ? `Database replaced: imported ${formatRecipesCountLocale(importedRecipes.length, 'en')}`
              : `Базу оновлено: імпортовано ${formatRecipesCountLocale(importedRecipes.length, 'uk')}`
          );
        } else {
          setRecipes((prev) => {
            const byId = new Map(prev.map((r) => [r.id, r]));
            importedRecipes.forEach((r) => byId.set(r.id, r));
            return Array.from(byId.values());
          });
          notify(
            lang === 'en'
              ? `Added/updated ${formatRecipesCountLocale(importedRecipes.length, 'en')}`
              : `Додано/оновлено ${formatRecipesCountLocale(importedRecipes.length, 'uk')}`
          );
        }
        setSettingsOpen(false);
      } catch {
        notify(
          lang === 'en'
            ? 'Error reading JSON file'
            : 'Помилка читання файлу JSON'
        );
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="pb-24 pb-nav-safe min-h-screen w-full max-w-full overflow-x-clip bg-linen-50 text-espresso-900">
      {/* Навігація (Десктоп зверху + Мобільна знизу) */}
      <Navigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        shoppingBadgeCount={remainingShoppingCount}
        feastCount={feastMenu.items.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Основна область контенту */}
      <main className="px-safe mx-auto w-full max-w-4xl pt-4 sm:px-6 sm:pt-8">
        {/* ДЕТАЛЬНА СТОРІНКА РЕЦЕПТА */}
        {selectedRecipe ? (
          <RecipeDetailPage
            recipe={selectedRecipe}
            isInFeast={feastRecipeIds.has(selectedRecipe.id)}
            lang={lang}
            onBack={() => setSelectedRecipeId(null)}
            onToggleFavorite={handleToggleFavorite}
            onToggleFeast={handleToggleFeast}
            onAddIngredientsToShopping={handleAddRecipeToShopping}
            onEdit={handleEditRecipe}
            onDelete={handleDeleteRecipe}
            onNotify={notify}
          />
        ) : (
          <>
            {/* ВКЛАДКА 1: ГОЛОВНИЙ ЕКРАН РЕЦЕПТІВ */}
            {activeTab === 'recipes' && (
              <div className="animate-fade-up space-y-6">
                <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-700">
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>{tr.homeBadge}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setImportModalOpen(true)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-2xl border border-amber-300 border-b-[3px] border-b-[#D97706] bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900 transition-all active:translate-y-[2px] active:border-b hover:bg-amber-100"
                      >
                        <Link2 className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                        <span>{tr.importByUrl}</span>
                      </button>
                    </div>
                    <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-espresso-900 sm:text-4xl">
                      {tr.yourRecipes}
                    </h1>
                    <p className="mt-1 text-sm text-espresso-600">
                      {formatRecipesCountLocale(recipes.length, lang)} ·{' '}
                      {tr.savedInBrowser}
                    </p>
                  </div>

                  {/* Швидкий пошук (назва + інгредієнти) та сортування */}
                  <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto lg:shrink-0">
                    <div className="relative min-w-0 w-full sm:flex-1 lg:w-60 lg:flex-none">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-600/60" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={tr.searchPlaceholder}
                        aria-label={tr.searchPlaceholder}
                        className="w-full rounded-full border border-stone-200/70 bg-white py-2.5 pl-10 pr-9 text-sm text-espresso-900 shadow-soft placeholder:text-espresso-600/60 focus:border-terracotta-400 focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label={tr.reset}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-espresso-600 hover:bg-linen-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                      <button
                        type="button"
                        onClick={() => setOnlyFavorites((v) => !v)}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-b-[3px] px-4 py-2.5 text-sm font-bold shadow-soft transition-all active:translate-y-[2px] active:border-b ${
                          onlyFavorites
                            ? 'border-terracotta-500 border-b-terracotta-700 bg-terracotta-500 text-white'
                            : 'border-linen-200 border-b-linen-300 bg-white text-espresso-700 hover:bg-linen-100'
                        }`}
                      >
                        <Heart
                          className="h-4 w-4 shrink-0"
                          fill={onlyFavorites ? 'currentColor' : 'none'}
                        />
                        <span>{tr.favorites}</span>
                      </button>

                      <div className="relative shrink-0">
                        <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-espresso-600" />
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          aria-label="Sort"
                          className="min-h-[44px] w-full appearance-none rounded-2xl border border-linen-200 border-b-[3px] border-b-linen-300 bg-white py-2.5 pl-9 pr-7 text-sm font-bold text-espresso-800 shadow-soft focus:border-terracotta-400 focus:outline-none sm:w-auto"
                        >
                          <option value="newest">{tr.sortNewest}</option>
                          <option value="fastest">{tr.sortFastest}</option>
                          <option value="title">{tr.sortTitle}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Горизонтальні пастельні стікери-теги категорій */}
                <div
                  role="tablist"
                  aria-label="Categories"
                  className="no-scrollbar flex w-full items-center gap-2 overflow-x-auto whitespace-nowrap pb-1.5"
                >
                  {CATEGORIES.map((cat) => {
                    const count = categoryCounts[cat.id] || 0;
                    const isSelected = activeCategory === cat.id;
                    const stTheme =
                      CATEGORY_THEMES[cat.id] || CATEGORY_THEMES.all;
                    return (
                      <button
                        key={cat.id}
                        role="tab"
                        aria-selected={isSelected}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl border border-b-[3px] px-3.5 py-2 text-xs font-bold transition-all active:translate-y-[2px] active:border-b sm:text-sm ${
                          isSelected
                            ? 'border-terracotta-600 border-b-terracotta-700 bg-terracotta-500 text-white shadow-soft'
                            : `${stTheme.badgeBg} shadow-sm hover:brightness-95`
                        }`}
                      >
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isSelected
                              ? 'bg-amber-300'
                              : stTheme.dot || 'bg-[#D97706]'
                          }`}
                        />
                        <span>{translateCategory(cat.id, lang)}</span>
                        <span
                          className={`rounded-lg px-1.5 py-0.5 text-[11px] font-extrabold ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-white/75 text-espresso-800'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Адаптивна сітка карток: 1 колонка (<480px), 2 колонки (480–1023px), 3 колонки (1024px+) */}
                {filteredRecipes.length > 0 ? (
                  <section className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredRecipes.map(({ recipe, matchedIngredients }) => (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        isInFeast={feastRecipeIds.has(recipe.id)}
                        matchedIngredients={matchedIngredients}
                        lang={lang}
                        onSelect={handleOpenRecipe}
                        onToggleFavorite={handleToggleFavorite}
                        onToggleFeast={handleToggleFeast}
                      />
                    ))}
                  </section>
                ) : (
                  <section className="rounded-3xl border border-dashed border-linen-300 bg-white/80 px-6 py-14 text-center">
                    <h2 className="font-serif text-2xl font-bold text-espresso-900">
                      {tr.nothingFound}
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-espresso-600">
                      {recipes.length === 0
                        ? tr.emptyBookDesc
                        : tr.emptyFilterDesc}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      {recipes.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setActiveCategory('all');
                            setOnlyFavorites(false);
                          }}
                          className="min-h-[44px] rounded-2xl border border-linen-200 bg-white px-5 py-2.5 text-sm font-semibold text-espresso-800 hover:bg-linen-100"
                        >
                          {tr.resetFilters}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleResetDemoRecipes}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-linen-200 bg-white px-5 py-2.5 text-sm font-semibold text-espresso-800 hover:bg-linen-100"
                        >
                          <RotateCcw className="h-4 w-4 shrink-0" />
                          <span>{tr.restoreDemo}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleTabChange('add')}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-terracotta-600"
                      >
                        <Plus className="h-4 w-4 shrink-0" />
                        <span>{tr.addRecipe}</span>
                      </button>
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* ВКЛАДКА 2: ДОДАТИ / РЕДАГУВАТИ РЕЦЕПТ */}
            {activeTab === 'add' && (
              <RecipeForm
                key={editingRecipe?.id || importedDraft?._draftKey || 'new-recipe'}
                initialRecipe={editingRecipe}
                prefillRecipe={importedDraft}
                lang={lang}
                onOpenUrlImport={() => setImportModalOpen(true)}
                onSave={handleSaveRecipe}
                onCancel={() => {
                  const backId = editingRecipe?.id || null;
                  setEditingRecipe(null);
                  setImportedDraft(null);
                  setActiveTab('recipes');
                  setSelectedRecipeId(backId);
                }}
              />
            )}

            {/* ВКЛАДКА 3: СПИСОК ПОКУПОК ТА ЗАСТІЛЛЯ */}
            {activeTab === 'feast' && (
              <FeastAndShoppingView
                recipes={recipes}
                feastMenu={feastMenu}
                setFeastMenu={setFeastMenu}
                recipeShoppingEntries={recipeShoppingEntries}
                setRecipeShoppingEntries={setRecipeShoppingEntries}
                manualShoppingItems={manualShoppingItems}
                setManualShoppingItems={setManualShoppingItems}
                checkedShoppingKeys={checkedShoppingKeys}
                setCheckedShoppingKeys={setCheckedShoppingKeys}
                lang={lang}
                onOpenRecipe={handleOpenRecipe}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>

      {/* Модальне вікно імпорту рецепта за посиланням (прибирається з DOM при закритті) */}
      {importModalOpen && (
        <ImportRecipeModal
          lang={lang}
          geminiApiKey={geminiApiKey}
          onOpenSettings={() => {
            setImportModalOpen(false);
            setSettingsOpen(true);
          }}
          onClose={() => setImportModalOpen(false)}
          onImported={handleImportedRecipeDraft}
        />
      )}

      {/* Модальне вікно Налаштувань (Мова, Тема, Gemini AI, Експорт / Імпорт бази JSON) */}
      {settingsOpen && (
        <SettingsModal
          recipesCount={recipes.length}
          theme={theme}
          onSetTheme={setTheme}
          lang={lang}
          onSetLang={(nextLang) => {
            setLang(nextLang);
            notify(
              nextLang === 'en'
                ? 'Language switched to English'
                : 'Мову змінено на українську'
            );
          }}
          geminiApiKey={geminiApiKey}
          onSaveGeminiApiKey={(nextKey) => {
            const clean = String(nextKey || '').trim();
            if (!clean) return;
            setGeminiApiKey(clean);
            notify(tr.geminiSavedToast);
          }}
          onDeleteGeminiApiKey={() => {
            setGeminiApiKey('');
            notify(tr.geminiClearedToast);
          }}
          onClose={() => setSettingsOpen(false)}
          onExport={handleExport}
          onImportFile={handleImportFile}
          onResetDemo={handleResetDemoRecipes}
        />
      )}

      {/* Спливаюче повідомлення (Toast) */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6">
          <div className="animate-fade-up rounded-2xl bg-espresso-900 px-4 py-3 text-sm font-medium text-white shadow-card">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
