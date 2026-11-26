import React from 'react';
import {
  ChefHat,
  BookOpen,
  Plus,
  ShoppingBag,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';

export default function Navigation({
  activeTab,
  onTabChange,
  shoppingBadgeCount,
  feastCount,
  theme,
  onToggleTheme,
  onOpenSettings,
}) {
  const navItems = [
    {
      id: 'recipes',
      label: 'Рецепти',
      mobileLabel: 'Рецепти',
      icon: BookOpen,
    },
    {
      id: 'add',
      label: 'Додати рецепт',
      mobileLabel: 'Додати',
      icon: Plus,
    },
    {
      id: 'feast',
      label: 'Список покупок та Застілля',
      mobileLabel: 'Покупки',
      icon: ShoppingBag,
      badge:
        shoppingBadgeCount > 0
          ? shoppingBadgeCount
          : feastCount > 0
          ? feastCount
          : 0,
    },
  ];

  return (
    <>
      {/* Верхня навігаційна панель (Десктоп + компактна шапка на мобільних) */}
      <header className="pt-safe sticky top-0 z-30 border-b border-linen-200/90 bg-linen-50/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          {/* Логотип */}
          <button
            type="button"
            onClick={() => onTabChange('recipes')}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-terracotta-500 text-white shadow-soft">
              <img
                src="./app-icon.png"
                alt="Шеф-повар Aleks"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="h-full w-full object-cover"
              />
              <ChefHat className="pointer-events-none absolute h-5 w-5 -z-10" />
            </div>
            <div>
              <span className="block font-serif text-lg font-bold leading-tight tracking-tight text-espresso-900 sm:text-xl">
                Шеф-повар Aleks
              </span>
              <span className="hidden text-[11px] font-medium text-espresso-600 sm:block">
                Книга домашніх рецептів
              </span>
            </div>
          </button>

          {/* Десктопне меню вкладок */}
          <nav
            aria-label="Основна навігація"
            className="hidden items-center gap-1 rounded-2xl border border-linen-200 bg-white/90 p-1 shadow-soft md:flex"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? item.id === 'add'
                        ? 'bg-terracotta-500 text-white shadow-sm'
                        : 'bg-espresso-900 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100 hover:text-espresso-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      className={`ml-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-terracotta-500 text-white'
                          : 'bg-olive-100 text-olive-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Перемикач теми + Кнопка Налаштувань */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              title={
                theme === 'dark'
                  ? 'Увімкнути світлу тему'
                  : 'Увімкнути темну тему'
              }
              aria-label={
                theme === 'dark'
                  ? 'Увімкнути світлу тему'
                  : 'Увімкнути темну тему'
              }
              className="flex h-9 w-9 items-center justify-center rounded-2xl border border-linen-200 bg-white text-espresso-800 shadow-soft transition-colors hover:border-linen-300 hover:bg-linen-100"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-espresso-700" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              title="Налаштування · Експорт / Імпорт бази рецептів (JSON)"
              className="inline-flex items-center gap-2 rounded-2xl border border-linen-200 bg-white px-3 py-2 text-xs font-semibold text-espresso-800 shadow-soft transition-colors hover:border-linen-300 hover:bg-linen-100"
            >
              <Settings className="h-4 w-4 text-terracotta-500" />
              <span className="hidden sm:inline">Налаштування</span>
            </button>
          </div>
        </div>
      </header>

      {/* Нижнє мобільне меню (як у мобільних додатках) */}
      <nav
        aria-label="Мобільна навігація"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-linen-200/90 bg-white/95 shadow-nav backdrop-blur-lg md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 items-center px-2 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isAdd = item.id === 'add';

            if (isAdd) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className="flex flex-col items-center justify-center py-1"
                >
                  <div
                    className={`-mt-5 flex h-12 w-12 items-center justify-center rounded-2xl shadow-card transition-transform active:scale-95 ${
                      isActive
                        ? 'bg-terracotta-600 text-white ring-4 ring-terracotta-100'
                        : 'bg-terracotta-500 text-white'
                    }`}
                  >
                    <Icon className="h-6 w-6" strokeWidth={2.25} />
                  </div>
                  <span
                    className={`mt-1 text-[11px] font-semibold ${
                      isActive ? 'text-terracotta-600' : 'text-espresso-600'
                    }`}
                  >
                    {item.mobileLabel}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 transition-colors ${
                  isActive ? 'text-terracotta-600' : 'text-espresso-600'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.8} />
                  {item.badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-olive-600 px-1 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-1 text-[11px] font-medium leading-none">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
