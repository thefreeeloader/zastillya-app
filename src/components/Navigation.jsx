import React from 'react';
import {
  BookOpen,
  Plus,
  ShoppingBag,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';
import { t } from '../utils/i18n';

export default function Navigation({
  activeTab,
  onTabChange,
  shoppingBadgeCount,
  feastCount,
  theme,
  onToggleTheme,
  lang = 'uk',
  onOpenSettings,
}) {
  const tr = t(lang);

  const navItems = [
    {
      id: 'recipes',
      label: tr.navRecipes,
      mobileLabel: tr.navRecipes,
      icon: BookOpen,
    },
    {
      id: 'add',
      label: tr.navAdd,
      mobileLabel: tr.navAddShort,
      icon: Plus,
    },
    {
      id: 'feast',
      label: tr.navFeast,
      mobileLabel: tr.navFeastShort,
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
      <header className="pt-safe sticky top-0 z-30 border-b border-stone-200/60 bg-linen-50/85 backdrop-blur-lg">
        <div className="px-safe mx-auto flex max-w-4xl items-center justify-between gap-2 py-2.5 sm:px-6 sm:py-3.5">
          {/* Назва додатка */}
          <button
            type="button"
            onClick={() => onTabChange('recipes')}
            className="shrink-0 whitespace-nowrap text-left transition-transform active:scale-95 hover:opacity-90"
          >
            <span className="block font-serif text-lg font-bold leading-tight tracking-tight text-espresso-900 sm:text-xl">
              {tr.appName}
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-espresso-600 lg:block">
              {tr.appSubtitle}
            </span>
          </button>

          {/* Десктопне меню вкладок */}
          <nav
            aria-label="Primary navigation"
            className="hidden shrink-0 items-center gap-1 rounded-full border border-stone-200/60 bg-white/90 p-1 shadow-soft backdrop-blur-md md:flex"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition-all active:scale-95 lg:gap-2 lg:px-4 lg:text-sm ${
                    isActive
                      ? item.id === 'add'
                        ? 'bg-terracotta-500 text-white shadow-sm'
                        : 'bg-espresso-900 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100 hover:text-espresso-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="lg:hidden">{item.mobileLabel}</span>
                  <span className="hidden lg:inline">{item.label}</span>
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
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? tr.themeLightTip : tr.themeDarkTip}
              aria-label={theme === 'dark' ? tr.themeLightTip : tr.themeDarkTip}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-linen-200 border-b-[3px] border-b-linen-300 bg-white text-espresso-800 shadow-soft transition-all active:translate-y-[2px] active:border-b hover:bg-linen-100"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 shrink-0 text-amber-400" />
              ) : (
                <Moon className="h-5 w-5 shrink-0 text-espresso-700" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              title={tr.settings}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-linen-200 border-b-[3px] border-b-linen-300 bg-white px-3 py-2 text-xs font-bold text-espresso-800 shadow-soft transition-all active:translate-y-[2px] active:border-b hover:bg-linen-100 lg:px-3.5"
            >
              <Settings className="h-5 w-5 shrink-0 text-terracotta-500 sm:h-4 sm:w-4" />
              <span className="hidden lg:inline">{tr.settings}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Стильна плаваюча нижня панель (Glass Tab Bar) для смартфонів від 320px */}
      <nav
        aria-label="Mobile navigation"
        className="bottom-safe-float fixed inset-x-3 z-40 mx-auto max-w-md rounded-[28px] border border-stone-200/70 bg-white/85 px-1.5 py-1.5 shadow-nav backdrop-blur-lg md:hidden"
      >
        <div className="grid grid-cols-3 items-center gap-1">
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
                  className="flex min-h-[48px] flex-col items-center justify-center transition-transform active:scale-95"
                >
                  <div
                    className={`flex h-11 w-full max-w-[104px] items-center justify-center gap-1.5 rounded-2xl border-b-[3px] border-b-terracotta-700 px-3.5 text-xs font-extrabold text-white shadow-card transition-all active:translate-y-[2px] active:border-b ${
                      isActive
                        ? 'bg-terracotta-600 ring-4 ring-terracotta-100'
                        : 'bg-terracotta-500 hover:bg-terracotta-600'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={2.4} />
                    <span>{item.mobileLabel}</span>
                  </div>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-full px-2 py-1.5 transition-all active:scale-95 ${
                  isActive
                    ? 'bg-terracotta-50 text-terracotta-600'
                    : 'text-espresso-600 hover:text-espresso-900'
                }`}
              >
                <div className="relative">
                  <Icon
                    className="h-5 w-5 shrink-0"
                    strokeWidth={isActive ? 2.25 : 1.85}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -right-3 -top-2 flex h-4 min-w-[18px] items-center justify-center rounded-full bg-olive-600 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`mt-1 text-[10px] leading-none ${
                    isActive ? 'font-bold' : 'font-medium'
                  }`}
                >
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
