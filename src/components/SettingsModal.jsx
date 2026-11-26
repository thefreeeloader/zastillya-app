import React, { useState, useRef } from 'react';
import {
  X,
  Download,
  Upload,
  HardDrive,
  RotateCcw,
  FileJson,
  Check,
  Sun,
  Moon,
} from 'lucide-react';
import { getLocalStorageUsageKb, pluralize } from '../utils/formatters';

export default function SettingsModal({
  recipesCount,
  theme,
  onSetTheme,
  onClose,
  onExport,
  onImportFile,
  onResetDemo,
}) {
  const [importMode, setImportMode] = useState('merge'); // 'merge' | 'replace'
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);

  const storageKb = getLocalStorageUsageKb();
  const storagePct = Math.min(100, Math.round((storageKb / 5120) * 100));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onImportFile(file, importMode);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-espresso-900/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up w-full max-w-lg overflow-hidden rounded-t-3xl bg-linen-50 shadow-2xl sm:rounded-3xl"
      >
        {/* Шапка */}
        <div className="flex items-center justify-between border-b border-linen-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-espresso-900">
              Налаштування та резервна копія
            </h2>
            <p className="text-xs text-espresso-600">
              Експорт, імпорт бази рецептів (JSON) та керування даними
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити налаштування"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-linen-200 text-espresso-700 hover:bg-linen-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Блок: Тема оформлення (Світла / Темна) */}
          <section className="rounded-3xl border border-linen-200 bg-white p-4 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-base font-bold text-espresso-900">
                  Тема оформлення
                </h3>
                <p className="text-xs text-espresso-600">
                  Перемикайте світлий або темний фон у будь-який момент
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-linen-200 bg-linen-50 p-1">
                <button
                  type="button"
                  onClick={() => onSetTheme('light')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    theme === 'light'
                      ? 'bg-terracotta-500 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Світла
                </button>
                <button
                  type="button"
                  onClick={() => onSetTheme('dark')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    theme === 'dark'
                      ? 'bg-terracotta-500 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Темна
                </button>
              </div>
            </div>
          </section>

          {/* Блок: Експорт / Імпорт бази рецептів (JSON) */}
          <section className="space-y-4 rounded-3xl border border-linen-200 bg-white p-5 shadow-soft">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-terracotta-50 text-terracotta-600">
                <FileJson className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-espresso-900">
                  Експорт / Імпорт бази рецептів (JSON)
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-espresso-600">
                  Завантажте резервну копію всіх своїх рецептів, святкового меню
                  та списку покупок одним файлом або перенесіть їх на інший
                  пристрій.
                </p>
              </div>
            </div>

            {/* Експорт */}
            <button
              type="button"
              onClick={onExport}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-espresso-900 px-4 py-3 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-espresso-800"
            >
              <Download className="h-4 w-4" />
              Завантажити резервну копію (JSON)
            </button>

            {/* Режим імпорту + кнопка імпорту */}
            <div className="space-y-2.5 border-t border-linen-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-espresso-600">
                Режим імпорту з файлу
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    importMode === 'merge'
                      ? 'border-olive-600 bg-olive-50 text-olive-800'
                      : 'border-linen-200 bg-linen-50/60 text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  {importMode === 'merge' && <Check className="h-3.5 w-3.5" />}
                  Додати до наявних
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('replace')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    importMode === 'replace'
                      ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-800'
                      : 'border-linen-200 bg-linen-50/60 text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  {importMode === 'replace' && <Check className="h-3.5 w-3.5" />}
                  Замінити всю базу
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm font-semibold text-terracotta-700 transition-colors hover:bg-terracotta-100"
              >
                <Upload className="h-4 w-4" />
                Імпортувати рецепти з JSON
              </button>
            </div>
          </section>

          {/* Інформація про пам'ять localStorage */}
          <section className="rounded-3xl border border-linen-200 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-espresso-800">
                <HardDrive className="h-4 w-4 text-olive-600" />
                Локальне сховище (localStorage)
              </span>
              <span className="font-medium text-espresso-600">
                {recipesCount}{' '}
                {pluralize(recipesCount, ['рецепт', 'рецепти', 'рецептів'])} · ~
                {storageKb} КБ
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-linen-100">
              <div
                className="h-full rounded-full bg-olive-600 transition-all"
                style={{ width: `${Math.max(3, storagePct)}%` }}
              />
            </div>
          </section>

          {/* Скидання до стартових 4 рецептів */}
          <div className="flex items-center justify-between gap-3 pt-1">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-espresso-600 hover:bg-linen-200/70 hover:text-espresso-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Відновити 4 стартові рецепти
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 px-3 py-2">
                <span className="text-xs font-medium text-amber-900">
                  Повернути початкову базу?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="rounded-lg bg-terracotta-500 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Так
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-espresso-700"
                >
                  Ні
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-linen-200 bg-white px-4 py-2 text-xs font-semibold text-espresso-800 hover:bg-linen-100"
            >
              Готово
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
