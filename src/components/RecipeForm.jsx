import React, { useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Upload,
  Link2,
  X,
  Check,
  AlertCircle,
  Timer,
  Sparkles,
  StickyNote,
  GripVertical,
  Image as ImageIcon,
} from 'lucide-react';
import RecipeCover from './RecipeCover';
import { CATEGORIES, DIFFICULTIES, UNITS } from '../data/initialRecipes';
import { compressImageFile, estimateBase64Kb } from '../utils/formatters';

const createEmptyIngredient = () => ({
  id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  name: '',
  amount: '',
  unit: 'г',
});

const createEmptyStep = () => ({
  id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  text: '',
  timerMinutes: 0,
});

export default function RecipeForm({ initialRecipe = null, onSave, onCancel }) {
  const isEdit = Boolean(initialRecipe);
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(initialRecipe?.title || '');
  const [category, setCategory] = useState(
    initialRecipe?.category || 'Основні страви'
  );
  const [description, setDescription] = useState(
    initialRecipe?.description || ''
  );
  const [image, setImage] = useState(initialRecipe?.image || '');
  const [photoMode, setPhotoMode] = useState(
    initialRecipe?.image && !initialRecipe.image.startsWith('data:')
      ? 'url'
      : 'upload'
  );
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const [cookTime, setCookTime] = useState(
    initialRecipe?.cookTime ? String(initialRecipe.cookTime) : '40'
  );
  const [servings, setServings] = useState(
    initialRecipe?.servings ? String(initialRecipe.servings) : '4'
  );
  const [calories, setCalories] = useState(
    initialRecipe?.calories ? String(initialRecipe.calories) : ''
  );
  const [difficulty, setDifficulty] = useState(
    initialRecipe?.difficulty || 'Легко'
  );
  const [isFestive, setIsFestive] = useState(
    Boolean(
      initialRecipe?.isFestive || initialRecipe?.category === 'Святковий стіл'
    )
  );
  const [tagsText, setTagsText] = useState(
    initialRecipe?.tags?.join(', ') || ''
  );
  const [notes, setNotes] = useState(initialRecipe?.notes || '');
  const [ingredients, setIngredients] = useState(
    initialRecipe?.ingredients?.length
      ? initialRecipe.ingredients.map((i) => ({
          ...i,
          unit: i.unit === 'шт' ? 'шт.' : i.unit || 'г',
        }))
      : [createEmptyIngredient(), createEmptyIngredient()]
  );
  const [steps, setSteps] = useState(
    initialRecipe?.steps?.length
      ? initialRecipe.steps.map((s) => ({ ...s }))
      : [createEmptyStep()]
  );
  const [draggedStepIndex, setDraggedStepIndex] = useState(null);
  const [error, setError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const recipeCategories = CATEGORIES.filter((c) => c.id !== 'all');
  const base64SizeKb = estimateBase64Kb(image);

  const processPhotoFile = async (file) => {
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    try {
      const dataUrl = await compressImageFile(file);
      setImage(dataUrl);
    } catch (err) {
      setError(err.message || 'Не вдалося обробити зображення.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    await processPhotoFile(file);
    e.target.value = '';
  };

  const handlePhotoDrop = async (e) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    await processPhotoFile(file);
  };

  const updateIngredient = (id, field, value) => {
    setIngredients((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'unit' && value === 'за смаком') {
          return { ...item, unit: value, amount: '' };
        }
        return { ...item, [field]: value };
      })
    );
  };

  const removeIngredient = (id) => {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev
    );
  };

  const moveItem = (setter, index, direction) => {
    setter((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const reorderStep = (fromIndex, toIndex) => {
    if (
      fromIndex === null ||
      toIndex === null ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0
    ) {
      return;
    }
    setSteps((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const updateStep = (id, field, value) => {
    setSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, [field]: value } : step))
    );
  };

  const removeStep = (id) => {
    setSteps((prev) =>
      prev.length > 1 ? prev.filter((step) => step.id !== id) : prev
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Вкажіть назву страви.');
      return;
    }

    const validIngredients = ingredients
      .map((i) => ({
        ...i,
        name: i.name.trim(),
        amount:
          i.unit === 'за смаком' ? '' : String(i.amount ?? '').trim(),
      }))
      .filter((i) => i.name.length > 0);

    if (validIngredients.length === 0) {
      setError('Додайте щонайменше один інгредієнт.');
      return;
    }

    const validSteps = steps
      .map((s) => ({
        ...s,
        text: s.text.trim(),
        timerMinutes: Math.max(0, Number(s.timerMinutes) || 0),
      }))
      .filter((s) => s.text.length > 0);

    if (validSteps.length === 0) {
      setError('Опишіть хоча б один крок приготування.');
      return;
    }

    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const parsedCalories = calories.trim()
      ? Math.max(1, Math.round(Number(calories) || 0))
      : '';

    const recipePayload = {
      id: initialRecipe?.id || `recipe-${Date.now()}`,
      title: trimmedTitle,
      category,
      description: description.trim(),
      image: image.trim(),
      cookTime: Math.max(1, Number(cookTime) || 30),
      servings: Math.max(1, Number(servings) || 4),
      calories: parsedCalories,
      difficulty,
      isFavorite: initialRecipe?.isFavorite || false,
      isFestive: isFestive || category === 'Святковий стіл',
      tags: parsedTags,
      notes: notes.trim(),
      ingredients: validIngredients,
      steps: validSteps,
      createdAt: initialRecipe?.createdAt || new Date().toISOString(),
    };

    onSave(recipePayload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-up mx-auto w-full max-w-3xl space-y-6 pb-8"
    >
      {/* Заголовок форми */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-bold text-espresso-900 sm:text-3xl">
            {isEdit ? 'Редагувати рецепт' : 'Додати новий рецепт'}
          </h1>
          <p className="mt-1 text-sm text-espresso-600">
            Усі зміни та завантажені фото автоматично зберігаються у браузері
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-linen-200 bg-white px-4 py-2 text-sm font-medium text-espresso-700 hover:bg-linen-100"
        >
          <X className="h-4 w-4 shrink-0" />
          <span>Скасувати</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Блок 1: Основні дані та фото страви */}
      <section className="space-y-5 rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-serif text-lg font-bold text-espresso-900">
          Основна інформація
        </h2>

        {/* Фото страви: Завантаження (стиснутий Base64) АБО URL */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
          <div className="sm:col-span-2">
            <RecipeCover
              image={image}
              title={title || 'Попередній перегляд'}
              category={category}
              className="aspect-[16/10] w-full rounded-2xl border border-linen-200"
            />
            {image && (
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-olive-700">
                  {base64SizeKb > 0
                    ? `Стиснуто (Base64): ~${base64SizeKb} КБ`
                    : 'Фото за посиланням'}
                </span>
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="shrink-0 font-semibold text-rose-700 hover:underline"
                >
                  Прибрати
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:col-span-3">
            {/* Перемикач способу додавання фото */}
            <div className="inline-flex w-fit rounded-xl border border-linen-200 bg-linen-50 p-1">
              <button
                type="button"
                onClick={() => setPhotoMode('upload')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  photoMode === 'upload'
                    ? 'bg-white text-espresso-900 shadow-sm'
                    : 'text-espresso-600 hover:text-espresso-900'
                }`}
              >
                <Upload className="h-3.5 w-3.5 text-terracotta-500" />
                З пристрою
              </button>
              <button
                type="button"
                onClick={() => setPhotoMode('url')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  photoMode === 'url'
                    ? 'bg-white text-espresso-900 shadow-sm'
                    : 'text-espresso-600 hover:text-espresso-900'
                }`}
              >
                <Link2 className="h-3.5 w-3.5 text-olive-600" />
                Посилання (URL)
              </button>
            </div>

            {photoMode === 'upload' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(true);
                }}
                onDragLeave={() => setIsDraggingPhoto(false)}
                onDrop={handlePhotoDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${
                  isDraggingPhoto
                    ? 'border-terracotta-500 bg-terracotta-50/60'
                    : 'border-linen-300 bg-linen-50/60 hover:border-terracotta-400 hover:bg-linen-100/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-terracotta-500 shadow-sm">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <p className="mt-2 text-xs font-semibold text-espresso-900">
                  {uploadingPhoto
                    ? 'Стиснення фото...'
                    : 'Натисніть або перетягніть фото сюди'}
                </p>
                <p className="mt-0.5 text-[11px] text-espresso-600">
                  Автоматично стискається у Base64 (~60–140 КБ) для localStorage
                </p>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-center gap-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-espresso-600">
                  Посилання на фото (URL)
                </label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-600/60" />
                  <input
                    type="url"
                    value={image.startsWith('data:') ? '' : image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://example.com/borshch.jpg"
                    className="w-full rounded-xl border border-linen-200 bg-linen-50/70 py-2.5 pl-9 pr-3 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-espresso-600">
                  Вставте пряме посилання на зображення або перемкніться на
                  завантаження з пристрою.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Назва страви */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
            Назва страви *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Наприклад: Вареники з вишнями на парі"
            className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Категорія, час приготування, базова кількість порцій, складність */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
              Категорія
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3 py-2.5 text-sm text-espresso-900 focus:border-terracotta-400 focus:bg-white focus:outline-none"
            >
              {recipeCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
              Час приготування (хв)
            </label>
            <input
              type="number"
              min="1"
              max="1440"
              required
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3 py-2.5 text-sm text-espresso-900 focus:border-terracotta-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
              Базова кількість порцій
            </label>
            <input
              type="number"
              min="1"
              max="50"
              required
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3 py-2.5 text-sm text-espresso-900 focus:border-terracotta-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
              Складність
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3 py-2.5 text-sm text-espresso-900 focus:border-terracotta-400 focus:bg-white focus:outline-none"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Калорійність + позначка "Святковий стіл" */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
              Калорійність (ккал / порція, необов’язково)
            </label>
            <input
              type="number"
              min="1"
              max="5000"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="Наприклад: 320"
              className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-linen-200 bg-linen-50/70 px-3.5 py-2.5 text-sm font-medium text-espresso-800 hover:bg-linen-100">
              <input
                type="checkbox"
                checked={isFestive || category === 'Святковий стіл'}
                onChange={(e) => setIsFestive(e.target.checked)}
                className="h-4 w-4 rounded accent-olive-600"
              />
              <Sparkles className="h-4 w-4 text-olive-600" />
              <span>Показувати у фільтрі «Святковий стіл»</span>
            </label>
          </div>
        </div>

        {/* Короткий опис */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
            Короткий опис страви
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Кілька теплих слів про смак або походження рецепта..."
            className="w-full rounded-xl border border-linen-200 bg-linen-50/70 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* Блок 2: Динамічний список інгредієнтів */}
      <section className="space-y-4 rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-bold text-espresso-900">
              Інгредієнти *
            </h2>
            <p className="text-xs text-espresso-600">
              Вкажіть числову кількість, щоб працював автоматичний перерахунок
              порцій
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setIngredients((prev) => [...prev, createEmptyIngredient()])
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-olive-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-olive-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Додати інгредієнт
          </button>
        </div>

        {/* Підписи колонок на десктопі */}
        <div className="hidden grid-cols-12 gap-2 px-2.5 text-[11px] font-semibold uppercase tracking-wide text-espresso-600 sm:grid">
          <span className="col-span-5">Назва продукту</span>
          <span className="col-span-2">Кількість</span>
          <span className="col-span-3">Одиниця виміру</span>
          <span className="col-span-2 text-right">Дії</span>
        </div>

        <div className="space-y-2.5">
          {ingredients.map((ing, index) => {
            const isToTaste = ing.unit === 'за смаком';
            const unitOptions = UNITS.includes(ing.unit)
              ? UNITS
              : [...UNITS, ing.unit];

            return (
              <div
                key={ing.id}
                className="grid grid-cols-1 gap-2 rounded-2xl border border-linen-100 bg-linen-50/50 p-2.5 sm:grid-cols-12 sm:items-center"
              >
                {/* 1. Назва продукту */}
                <input
                  type="text"
                  value={ing.name}
                  onChange={(e) =>
                    updateIngredient(ing.id, 'name', e.target.value)
                  }
                  placeholder="Назва продукту (напр. Борошно)"
                  className="rounded-xl border border-linen-200 bg-white px-3 py-2 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none sm:col-span-5"
                />

                {/* 2. Кількість (число для перерахунку) + 3. Одиниця виміру */}
                <div className="grid grid-cols-2 gap-2 sm:col-span-5 sm:grid-cols-5">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    disabled={isToTaste}
                    value={isToTaste ? '' : ing.amount}
                    onChange={(e) =>
                      updateIngredient(ing.id, 'amount', e.target.value)
                    }
                    placeholder={isToTaste ? '—' : 'Кількість'}
                    aria-label="Кількість"
                    className="rounded-xl border border-linen-200 bg-white px-2.5 py-2 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none disabled:bg-linen-100 disabled:text-espresso-600/40 sm:col-span-2"
                  />
                  <select
                    value={ing.unit}
                    onChange={(e) =>
                      updateIngredient(ing.id, 'unit', e.target.value)
                    }
                    aria-label="Одиниця виміру"
                    className="rounded-xl border border-linen-200 bg-white px-2.5 py-2 text-sm text-espresso-900 focus:border-terracotta-400 focus:outline-none sm:col-span-3"
                  >
                    {unitOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Кнопки порядку та видалення */}
                <div className="flex items-center justify-end gap-0.5 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => moveItem(setIngredients, index, -1)}
                    disabled={index === 0}
                    className="rounded-lg p-1.5 text-espresso-600 hover:bg-white disabled:opacity-30"
                    title="Перемістити вгору"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(setIngredients, index, 1)}
                    disabled={index === ingredients.length - 1}
                    className="rounded-lg p-1.5 text-espresso-600 hover:bg-white disabled:opacity-30"
                    title="Перемістити вниз"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeIngredient(ing.id)}
                    disabled={ingredients.length === 1}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                    title="Видалити інгредієнт"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            setIngredients((prev) => [...prev, createEmptyIngredient()])
          }
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-olive-300 bg-olive-50/50 py-2.5 text-sm font-semibold text-olive-700 transition-colors hover:bg-olive-50"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Додати інгредієнт</span>
        </button>
      </section>

      {/* Блок 3: Динамічні кроки приготування */}
      <section className="space-y-4 rounded-3xl border border-linen-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-bold text-espresso-900">
              Кроки приготування *
            </h2>
            <p className="text-xs text-espresso-600">
              Перетягуйте кроки або користуйтеся стрілками, щоб змінити порядок
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSteps((prev) => [...prev, createEmptyStep()])}
            className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-terracotta-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Додати крок
          </button>
        </div>

        <div className="space-y-3">
          {steps.map((step, index) => (
            <div
              key={step.id}
              draggable
              onDragStart={() => setDraggedStepIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                reorderStep(draggedStepIndex, index);
                setDraggedStepIndex(null);
              }}
              onDragEnd={() => setDraggedStepIndex(null)}
              className={`rounded-2xl border p-3.5 transition-all ${
                draggedStepIndex === index
                  ? 'border-terracotta-400 bg-terracotta-50/40 opacity-75'
                  : 'border-linen-200/80 bg-linen-50/50'
              }`}
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="cursor-grab text-espresso-600/60 hover:text-espresso-900 active:cursor-grabbing"
                    title="Перетягніть, щоб змінити порядок"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <span className="inline-flex h-6 items-center rounded-full bg-terracotta-100 px-2.5 text-xs font-bold text-terracotta-700">
                    Крок {index + 1}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1.5 text-xs text-espresso-600">
                    <Timer className="h-3.5 w-3.5 text-terracotta-500" />
                    <span className="hidden sm:inline">Таймер (хв):</span>
                    <input
                      type="number"
                      min="0"
                      max="600"
                      value={step.timerMinutes || ''}
                      onChange={(e) =>
                        updateStep(step.id, 'timerMinutes', e.target.value)
                      }
                      placeholder="0"
                      className="w-16 rounded-lg border border-linen-200 bg-white px-2 py-1 text-xs text-espresso-900 focus:border-terracotta-400 focus:outline-none"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => moveItem(setSteps, index, -1)}
                    disabled={index === 0}
                    title="Перемістити крок вище"
                    className="rounded-lg p-1.5 text-espresso-600 hover:bg-white disabled:opacity-30"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(setSteps, index, 1)}
                    disabled={index === steps.length - 1}
                    title="Перемістити крок нижче"
                    className="rounded-lg p-1.5 text-espresso-600 hover:bg-white disabled:opacity-30"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStep(step.id)}
                    disabled={steps.length === 1}
                    title="Видалити крок"
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <textarea
                rows={2}
                value={step.text}
                onChange={(e) => updateStep(step.id, 'text', e.target.value)}
                placeholder="Опишіть цей етап приготування..."
                className="w-full rounded-xl border border-linen-200 bg-white px-3 py-2 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSteps((prev) => [...prev, createEmptyStep()])}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-terracotta-300 bg-terracotta-50/40 py-2.5 text-sm font-semibold text-terracotta-700 transition-colors hover:bg-terracotta-50"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Додати крок</span>
        </button>
      </section>

      {/* Блок 4: Власні нотатки, поради та теги */}
      <section className="space-y-4 rounded-3xl border border-amber-200/80 bg-gradient-to-br from-white to-amber-50/40 p-5 shadow-soft sm:p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <StickyNote className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-espresso-900">
              Власні нотатки та поради
            </h2>
            <p className="text-xs text-espresso-600">
              Сімейні секрети, варіанти подачі або чим можна замінити продукти
            </p>
          </div>
        </div>

        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Наприклад: Якщо сир занадто вологий, відтисніть його через марлю. Найкраще смакує зі сметаною та медом..."
          className="w-full rounded-xl border border-linen-200 bg-white px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none"
        />

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso-600">
            Теги для зручного пошуку (через кому, необов’язково)
          </label>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="домашнє, святкове, швидко"
            className="w-full rounded-xl border border-linen-200 bg-white px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none"
          />
        </div>
      </section>

      {/* Кнопки збереження */}
      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] rounded-2xl border border-linen-200 bg-white px-5 py-3 text-sm font-semibold text-espresso-700 hover:bg-linen-100"
        >
          Скасувати
        </button>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-terracotta-500 px-6 py-3 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-terracotta-600"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{isEdit ? 'Зберегти зміни' : 'Зберегти рецепт'}</span>
        </button>
      </div>
    </form>
  );
}
