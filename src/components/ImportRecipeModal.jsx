import React, { useState } from 'react';
import {
  X,
  Link2,
  Sparkles,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Youtube,
  Globe,
  ClipboardPaste,
  KeyRound,
  Settings,
} from 'lucide-react';
import {
  importRecipeFromUrl,
  importRecipeFromText,
  detectRecipePlatform,
  getPlatformLabel,
} from '../utils/recipeImporter';
import { t } from '../utils/i18n';

export default function ImportRecipeModal({
  onClose,
  onImported,
  onOpenSettings,
  geminiApiKey = '',
  lang = 'uk',
}) {
  const tr = t(lang);
  const hasGemini = Boolean((geminiApiKey || '').trim());
  const [mode, setMode] = useState('url'); // 'url' | 'text'
  const [url, setUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusPhase, setStatusPhase] = useState(''); // 'fetching' | 'gemini' | ''
  const [error, setError] = useState('');
  const [partialNotice, setPartialNotice] = useState('');
  const [pendingDraft, setPendingDraft] = useState(null);

  const detectedPlatform = detectRecipePlatform(url);

  const handlePasteFromClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip) return;
      if (mode === 'url') {
        setUrl(clip.trim());
      } else {
        setRawText(clip);
      }
      setError('');
    } catch {
      setError(
        lang === 'en'
          ? 'Allow clipboard access or paste the text manually.'
          : 'Надайте доступ до буфера обміну або вставте текст вручну.'
      );
    }
  };

  const handleFetchUrl = async (e) => {
    e.preventDefault();
    setError('');
    setPartialNotice('');
    setPendingDraft(null);
    setLoading(true);
    setStatusPhase('fetching');

    try {
      const draft = await importRecipeFromUrl(url, {
        geminiApiKey,
        lang,
        onStatus: (phase) => setStatusPhase(phase),
      });

      if (draft.aiWarning) {
        setError(draft.aiWarning);
      }

      if (draft.importQuality === 'full') {
        onImported(draft);
        return;
      }

      // Якщо соцмережа (TikTok/Instagram) або сайт повернули лише частину даних
      setPendingDraft(draft);
      setPartialNotice(
        draft.importQuality === 'manual_text_needed'
          ? lang === 'en'
            ? `${getPlatformLabel(draft.platform)} restricts direct reading without login. Paste the copied video/post description below — or open the form directly.`
            : `${getPlatformLabel(draft.platform)} обмежує автоматичне читання опису без входу. Вставте нижче скопійований текст із опису відео/поста — або перейдіть одразу до форми.`
          : lang === 'en'
          ? `Fetched basic info (${draft.title}). Paste the description text below for smart extraction or open the form.`
          : `Зчитано базові дані (${draft.title}). Можете додати текст опису нижче для авторозбору інгредієнтів або одразу відкрити форму.`
      );
    } catch (err) {
      setError(
        err.message ||
          (lang === 'en'
            ? 'Could not extract recipe from URL.'
            : 'Не вдалося зчитати рецепт за посиланням.')
      );
    } finally {
      setLoading(false);
      setStatusPhase('');
    }
  };

  const handleParseText = async (e) => {
    e.preventDefault();
    setError('');
    if (!rawText.trim()) {
      setError(
        lang === 'en'
          ? 'Paste recipe text or video description.'
          : 'Вставте текст рецепта або опис відео.'
      );
      return;
    }

    setLoading(true);
    setStatusPhase(hasGemini ? 'gemini' : '');
    try {
      const parsed = await importRecipeFromText(rawText, {
        geminiApiKey,
        fallbackTitle: pendingDraft?.title || '',
        fallbackImage: pendingDraft?.image || '',
        sourceUrl: url.trim(),
        lang,
        onStatus: (phase) => setStatusPhase(phase),
      });

      const merged = {
        ...(pendingDraft || {}),
        ...parsed,
        title:
          parsed.title &&
          !/^(Імпортований рецепт|Imported Recipe)$/i.test(parsed.title)
            ? parsed.title
            : pendingDraft?.title || parsed.title,
        image: pendingDraft?.image || parsed.image || '',
        notes: [
          parsed.notes,
          pendingDraft?.notes && !parsed.notes?.includes(url.trim())
            ? pendingDraft.notes
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
      };
      onImported(merged);
    } catch (err) {
      setError(
        err.message ||
          (lang === 'en'
            ? 'Could not parse recipe text.'
            : 'Не вдалося розібрати текст рецепта.')
      );
    } finally {
      setLoading(false);
      setStatusPhase('');
    }
  };

  const loadingLabel =
    statusPhase === 'gemini'
      ? tr.statusRunningGemini
      : statusPhase === 'fetching'
      ? tr.statusFetchingPage
      : tr.fetchingRecipe;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-espresso-900/55 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-linen-50 shadow-2xl sm:rounded-3xl"
      >
        {/* Шапка */}
        <div className="flex shrink-0 items-center justify-between border-b border-linen-200 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-bold text-espresso-900 sm:text-xl">
              {tr.importModalTitle}
            </h2>
            <p className="text-xs text-espresso-600">{tr.importModalSub}</p>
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

        {/* Вміст із прокруткою */}
        <div className="pb-safe space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* Перемикач: За посиланням | З тексту опису */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-linen-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setMode('url');
                setError('');
              }}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === 'url'
                  ? 'bg-terracotta-500 text-white shadow-sm'
                  : 'text-espresso-700 hover:bg-linen-100'
              }`}
            >
              <Link2 className="h-4 w-4 shrink-0" />
              <span>{tr.tabByUrl}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('text');
                setError('');
              }}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === 'text'
                  ? 'bg-terracotta-500 text-white shadow-sm'
                  : 'text-espresso-700 hover:bg-linen-100'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>{tr.tabByText}</span>
            </button>
          </div>

          {/* Статус Google Gemini 2.5 Flash */}
          {hasGemini ? (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-olive-200 bg-olive-50/70 px-3.5 py-2.5 text-xs font-semibold text-olive-700">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{tr.geminiActiveBadge}</span>
              </span>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-olive-700 hover:bg-olive-100"
                >
                  <KeyRound className="h-3.5 w-3.5 shrink-0" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-amber-900">
                  {tr.geminiMissingTitle}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-amber-950/80">
                  {tr.geminiMissingSub}
                </p>
              </div>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-espresso-800 shadow-sm hover:bg-linen-100"
                >
                  <Settings className="h-3.5 w-3.5 text-terracotta-500" />
                  <span>{tr.configureKeyBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* Підтримувані платформи */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-rose-700">
              <Youtube className="h-3.5 w-3.5 shrink-0" />
              YouTube / Shorts
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-linen-200/80 px-2.5 py-1 text-espresso-800">
              TikTok
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">
              Instagram Reels
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-olive-50 px-2.5 py-1 text-olive-700">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              {tr.culinarySites}
            </span>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* РЕЖИМ 1: ІМПОРТ ЗА ПОСИЛАННЯМ */}
          {mode === 'url' && (
            <form onSubmit={handleFetchUrl} className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-espresso-600">
                    {tr.urlInputLabel}
                  </label>
                  {url.trim() && detectedPlatform !== 'unknown' && (
                    <span className="rounded-full bg-olive-100 px-2.5 py-0.5 text-[11px] font-semibold text-olive-700">
                      {getPlatformLabel(detectedPlatform)}
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://youtu.be/... або https://klopotenko.com/..."
                    className="min-h-[44px] w-full flex-1 rounded-xl border border-linen-200 bg-white px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    title="Вставити з буфера обміну"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-linen-200 bg-white text-espresso-700 hover:bg-linen-100"
                  >
                    <ClipboardPaste className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-terracotta-500 px-5 py-3 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-terracotta-600 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    <span>{loadingLabel}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>
                      {hasGemini ? tr.fetchRecipeAiBtn : tr.fetchRecipeBtn}
                    </span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Повідомлення при частковому імпорті (напр. Instagram/TikTok) */}
          {partialNotice && pendingDraft && (
            <div className="space-y-3 rounded-2xl border border-olive-200 bg-olive-50/70 p-4">
              <div className="flex items-start gap-2.5 text-xs font-medium text-olive-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive-600" />
                <span>{partialNotice}</span>
              </div>

              <textarea
                rows={4}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Paste the ingredients and steps description from the video/post here...'
                    : 'Вставте сюди опис інгредієнтів та приготування з поста/відео...'
                }
                className="w-full rounded-xl border border-linen-200 bg-white px-3 py-2 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {rawText.trim() && (
                  <button
                    type="button"
                    onClick={handleParseText}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-olive-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-olive-700"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>{tr.parseIntoRecipeBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onImported(pendingDraft)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-linen-200 bg-white px-4 py-2.5 text-xs font-semibold text-espresso-800 hover:bg-linen-100"
                >
                  {tr.openFormDraftBtn}
                </button>
              </div>
            </div>
          )}

          {/* РЕЖИМ 2: РОЗБІР З ТЕКСТУ ОПИСУ */}
          {mode === 'text' && (
            <form onSubmit={handleParseText} className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-espresso-600">
                    {tr.textInputLabel}
                  </label>
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="inline-flex items-center gap-1 rounded-lg bg-linen-100 px-2.5 py-1 text-xs font-semibold text-espresso-700 hover:bg-linen-200"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5 shrink-0" />
                    <span>{tr.pasteBtn}</span>
                  </button>
                </div>
                <textarea
                  rows={6}
                  required
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Example:\nCottage Cheese Bake\n\nIngredients:\nCottage cheese — 500 g\nEggs — 2 pcs\nSugar — 3 tbsp\n\nInstructions:\n1. Whisk everything together.\n2. Bake 35 min at 180°C.'
                      : 'Наприклад:\nСирна запіканка\n\nІнгредієнти:\nСир — 500 г\nЯйця — 2 шт.\nЦукор — 3 ст. л.\n\nПриготування:\n1. Збийте сир із яйцями та цукром.\n2. Випікайте 35 хвилин при 180°C.'
                  }
                  className="w-full rounded-xl border border-linen-200 bg-white px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-600/50 focus:border-terracotta-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-olive-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-olive-700 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    <span>{loadingLabel}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>
                      {hasGemini ? tr.parseTextAiBtn : tr.parseTextBtn}
                    </span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
