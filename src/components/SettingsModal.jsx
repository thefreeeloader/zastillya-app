import React, { useState, useRef, useEffect } from 'react';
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
  Globe,
  KeyRound,
  Eye,
  EyeOff,
  ExternalLink,
  Sparkles,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { getLocalStorageUsageKb } from '../utils/formatters';
import { t, formatRecipesCountLocale } from '../utils/i18n';

export default function SettingsModal({
  recipesCount,
  theme,
  onSetTheme,
  lang = 'uk',
  onSetLang,
  geminiApiKey = '',
  onSaveGeminiApiKey,
  onDeleteGeminiApiKey,
  onSetGeminiApiKey,
  onClose,
  onExport,
  onImportFile,
  onResetDemo,
}) {
  const tr = t(lang);
  const [importMode, setImportMode] = useState('merge'); // 'merge' | 'replace'
  const [confirmReset, setConfirmReset] = useState(false);
  const [keyDraft, setKeyDraft] = useState(geminiApiKey || '');
  const [keyError, setKeyError] = useState('');
  const [showKey, setShowKey] = useState(false);
  const fileInputRef = useRef(null);
  const keyInputRef = useRef(null);

  useEffect(() => {
    setKeyDraft(geminiApiKey || '');
    setKeyError('');
  }, [geminiApiKey]);

  const hasSavedKey = Boolean((geminiApiKey || '').trim());

  const handlePasteGeminiKey = (e) => {
    const pasted = e.clipboardData?.getData('text');
    if (typeof pasted === 'string' && pasted.length > 0) {
      e.preventDefault();
      const cleaned = pasted.replace(/\s+/g, '');
      setKeyDraft(cleaned);
      setKeyError('');
    }
  };

  const handleSaveGeminiKey = (e) => {
    e.preventDefault();
    const raw = keyDraft || keyInputRef.current?.value || '';
    const cleaned = raw.replace(/\s+/g, '').trim();
    // Порожнє поле ніколи не очищає збережений ключ мовчки
    if (!cleaned) {
      setKeyError(tr.geminiEmptyError);
      keyInputRef.current?.focus();
      return;
    }
    setKeyDraft(cleaned);
    setKeyError('');
    if (onSaveGeminiApiKey) {
      onSaveGeminiApiKey(cleaned);
    } else if (onSetGeminiApiKey) {
      onSetGeminiApiKey(cleaned);
    }
  };

  const handleDeleteGeminiKey = () => {
    setKeyDraft('');
    setKeyError('');
    if (onDeleteGeminiApiKey) {
      onDeleteGeminiApiKey();
    } else if (onSetGeminiApiKey) {
      onSetGeminiApiKey('');
    }
  };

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
        className="animate-fade-up flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-linen-50 shadow-2xl sm:rounded-3xl"
      >
        {/* Шапка */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-linen-200 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-bold text-espresso-900 sm:text-xl">
              {tr.settingsTitle}
            </h2>
            <p className="text-xs text-espresso-600">{tr.settingsSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr.close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-linen-200 text-espresso-700 hover:bg-linen-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pb-safe space-y-4 overflow-y-auto p-5 sm:space-y-5 sm:p-6">
          {/* Блок: Мова додатка (Українська / English) */}
          <section className="rounded-3xl border border-linen-200 bg-white p-4 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-olive-50 text-olive-600">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold text-espresso-900">
                    {tr.languageTitle}
                  </h3>
                  <p className="text-xs text-espresso-600">{tr.languageSub}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-linen-200 bg-linen-50 p-1">
                <button
                  type="button"
                  onClick={() => onSetLang('uk')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    lang === 'uk'
                      ? 'bg-terracotta-500 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  <span>Українська</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetLang('en')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    lang === 'en'
                      ? 'bg-terracotta-500 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  <span>English</span>
                </button>
              </div>
            </div>
          </section>

          {/* Блок: Тема оформлення («Теплий пергамент» / «Вечірня кухня») */}
          <section className="rounded-3xl border border-stone-200/60 bg-white p-4 shadow-soft">
            <div className="space-y-3">
              <div>
                <h3 className="font-serif text-base font-bold text-espresso-900">
                  {tr.themeTitle}
                </h3>
                <p className="text-xs text-espresso-600">{tr.themeSub}</p>
              </div>
              <div className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-linen-200 bg-linen-50 p-1">
                <button
                  type="button"
                  onClick={() => onSetTheme('light')}
                  className={`inline-flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-center text-xs font-semibold leading-tight transition-all active:scale-95 sm:flex-row sm:gap-1.5 ${
                    theme === 'light'
                      ? 'bg-terracotta-500 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  <Sun className="h-4 w-4 shrink-0" />
                  <span>{tr.themeLight}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetTheme('dark')}
                  className={`inline-flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-center text-xs font-semibold leading-tight transition-all active:scale-95 sm:flex-row sm:gap-1.5 ${
                    theme === 'dark'
                      ? 'bg-terracotta-500 text-white shadow-sm'
                      : 'text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  <Moon className="h-4 w-4 shrink-0" />
                  <span>{tr.themeDark}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Блок: ШІ-імпорт рецептів (Google Gemini API Key) */}
          <section className="space-y-3.5 rounded-3xl border border-linen-200 bg-white p-4 shadow-soft sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-olive-50 text-olive-600">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-base font-bold text-espresso-900">
                    {tr.geminiSettingsTitle}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-espresso-600">
                    {tr.geminiSettingsSub}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  hasSavedKey
                    ? 'bg-olive-50 text-olive-700'
                    : 'bg-linen-100 text-espresso-600'
                }`}
              >
                <KeyRound className="h-3 w-3 shrink-0" />
                {hasSavedKey ? tr.geminiStatusConnected : tr.geminiStatusNotSet}
              </span>
            </div>

            <form onSubmit={handleSaveGeminiKey} noValidate className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    ref={keyInputRef}
                    type={showKey ? 'text' : 'password'}
                    value={keyDraft}
                    onChange={(e) => {
                      setKeyDraft(e.target.value);
                      if (keyError) setKeyError('');
                    }}
                    onPaste={handlePasteGeminiKey}
                    placeholder={tr.geminiKeyPlaceholder}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="min-h-[44px] w-full rounded-xl border border-linen-200 bg-linen-50/70 py-2.5 pl-3.5 pr-11 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={
                      showKey
                        ? lang === 'en'
                          ? 'Hide API key'
                          : 'Приховати ключ'
                        : lang === 'en'
                        ? 'Show API key'
                        : 'Показати ключ'
                    }
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-espresso-600 hover:bg-linen-100"
                  >
                    {showKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {keyError && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                  <span>{keyError}</span>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-olive-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-olive-700"
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{tr.geminiSaveKey}</span>
                </button>
                {hasSavedKey && (
                  <button
                    type="button"
                    onClick={handleDeleteGeminiKey}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{tr.geminiClearKey}</span>
                  </button>
                )}
              </div>
            </form>

            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta-600 hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span>{tr.geminiGetKeyLink}</span>
            </a>
          </section>

          {/* Блок: Експорт / Імпорт бази рецептів (JSON) */}
          <section className="space-y-4 rounded-3xl border border-linen-200 bg-white p-5 shadow-soft">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-terracotta-50 text-terracotta-600">
                <FileJson className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-espresso-900">
                  {tr.backupTitle}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-espresso-600">
                  {tr.backupSub}
                </p>
              </div>
            </div>

            {/* Експорт */}
            <button
              type="button"
              onClick={onExport}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-espresso-900 px-4 py-3 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-espresso-800"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>{tr.exportJsonBtn}</span>
            </button>

            {/* Режим імпорту + кнопка імпорту */}
            <div className="space-y-2.5 border-t border-linen-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-espresso-600">
                {tr.importModeLabel}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    importMode === 'merge'
                      ? 'border-olive-600 bg-olive-50 text-olive-800'
                      : 'border-linen-200 bg-linen-50/60 text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  {importMode === 'merge' && (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{tr.importMerge}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('replace')}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    importMode === 'replace'
                      ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-800'
                      : 'border-linen-200 bg-linen-50/60 text-espresso-700 hover:bg-linen-100'
                  }`}
                >
                  {importMode === 'replace' && (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{tr.importReplace}</span>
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
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm font-semibold text-terracotta-700 transition-colors hover:bg-terracotta-100"
              >
                <Upload className="h-4 w-4 shrink-0" />
                <span>{tr.importJsonBtn}</span>
              </button>
            </div>
          </section>

          {/* Інформація про пам'ять localStorage */}
          <section className="rounded-3xl border border-linen-200 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-espresso-800">
                <HardDrive className="h-4 w-4 shrink-0 text-olive-600" />
                <span>{tr.storageLabel}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap font-medium text-espresso-600">
                {formatRecipesCountLocale(recipesCount, lang)} · ~{storageKb}{' '}
                {tr.kb}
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
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-espresso-600 hover:bg-linen-200/70 hover:text-espresso-900"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>{tr.restoreDemoBtn}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 px-3 py-2">
                <span className="text-xs font-medium text-amber-900">
                  {tr.restoreConfirm}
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
                  {tr.yes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-espresso-700"
                >
                  {tr.no}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-linen-200 bg-white px-4 py-2 text-xs font-semibold text-espresso-800 hover:bg-linen-100"
            >
              {tr.done}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
