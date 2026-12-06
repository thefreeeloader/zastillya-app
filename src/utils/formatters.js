/**
 * Українське відмінювання числівників: pluralize(5, ['рецепт', 'рецепти', 'рецептів'])
 */
export function pluralize(count, forms) {
  const abs = Math.abs(Number(count) || 0);
  const mod100 = abs % 100;
  const mod10 = abs % 10;

  if (mod100 > 10 && mod100 < 20) return forms[2];
  if (mod10 === 1) return forms[0];
  if (mod10 >= 2 && mod10 <= 4) return forms[1];
  return forms[2];
}

/**
 * Форматування часу приготування: 95 -> "1 год 35 хв", 25 -> "25 хв"
 */
export function formatCookTime(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  if (total === 0) return '—';
  if (total < 60) return `${total} хв`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m > 0 ? `${h} год ${m} хв` : `${h} год`;
}

/**
 * Розумне масштабування кількості інгредієнта відповідно до обраної кількості порцій
 */
export function parseAmount(raw) {
  if (raw === null || raw === undefined) return null;
  const str = String(raw).trim().replace(',', '.');
  if (!str) return null;

  // Підтримка дробів типу "1/2"
  if (/^\d+\s*\/\s*\d+$/.test(str)) {
    const [num, den] = str.split('/').map(Number);
    return den ? num / den : null;
  }

  const parsed = Number(str);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatNumber(num) {
  if (!Number.isFinite(num)) return '';
  if (Math.abs(num - Math.round(num)) < 0.01) {
    return String(Math.round(num));
  }
  const rounded = Math.round(num * 10) / 10;
  return String(rounded).replace('.', ',');
}

export function scaleIngredientAmount(amount, baseServings, targetServings) {
  const numeric = parseAmount(amount);
  if (numeric === null) return amount || '';
  const ratio = (Number(targetServings) || 1) / (Number(baseServings) || 1);
  return formatNumber(numeric * ratio);
}

/**
 * Нормалізація одиниць виміру для розумного об'єднання однакових продуктів
 * (г + кг -> єдина вагова група; мл + л -> єдина об'ємна група)
 */
function normalizeUnitForMerge(unitRaw, numericValue) {
  const unit = (unitRaw || '').trim().toLowerCase();
  if (unit === 'г' || unit === 'гр' || unit === 'гр.') {
    return { group: 'weight_g', unitLabel: 'г', value: numericValue };
  }
  if (unit === 'кг') {
    return {
      group: 'weight_g',
      unitLabel: 'г',
      value: numericValue !== null ? numericValue * 1000 : null,
    };
  }
  if (unit === 'мл') {
    return { group: 'volume_ml', unitLabel: 'мл', value: numericValue };
  }
  if (unit === 'л') {
    return {
      group: 'volume_ml',
      unitLabel: 'мл',
      value: numericValue !== null ? numericValue * 1000 : null,
    };
  }
  const cleanLabel = unit === 'шт' ? 'шт.' : (unitRaw || '').trim();
  return {
    group: `unit_${cleanLabel.toLowerCase()}`,
    unitLabel: cleanLabel,
    value: numericValue,
  };
}

function formatMergedMeasure(group, unitLabel, numericValue, rawAmount) {
  if (numericValue === null) {
    return {
      displayAmount: rawAmount || '',
      displayUnit: unitLabel || '',
    };
  }
  if (group === 'weight_g' && numericValue >= 1000) {
    return {
      displayAmount: formatNumber(numericValue / 1000),
      displayUnit: 'кг',
    };
  }
  if (group === 'volume_ml' && numericValue >= 1000) {
    return {
      displayAmount: formatNumber(numericValue / 1000),
      displayUnit: 'л',
    };
  }
  return {
    displayAmount: formatNumber(numericValue),
    displayUnit: unitLabel || '',
  };
}

/**
 * Єдине об'єднання однакових інгредієнтів зі святкового меню та окремо доданих рецептів
 * (наприклад, 300 г + 200 г борошна -> «Борошно — 500 г»)
 */
export function buildUnifiedShoppingList(
  feastItems = [],
  recipes = [],
  recipeShoppingEntries = []
) {
  const map = new Map();

  const addIngredientToMap = (ing, ratio, sourceTitle) => {
    const cleanName = (ing.name || '').trim();
    if (!cleanName) return;

    const rawNum = parseAmount(ing.amount);
    const scaledNum = rawNum !== null ? rawNum * ratio : null;
    const norm = normalizeUnitForMerge(ing.unit, scaledNum);
    const key = `${cleanName.toLowerCase()}__${norm.group}`;

    if (map.has(key)) {
      const existing = map.get(key);
      if (existing.numericValue !== null && norm.value !== null) {
        existing.numericValue += norm.value;
      } else if (norm.value !== null) {
        existing.numericValue = norm.value;
      }
      if (sourceTitle && !existing.sources.includes(sourceTitle)) {
        existing.sources.push(sourceTitle);
      }
    } else {
      map.set(key, {
        key,
        name: cleanName,
        group: norm.group,
        unitLabel: norm.unitLabel,
        numericValue: norm.value,
        rawAmount: scaledNum === null ? ing.amount || '' : '',
        sources: sourceTitle ? [sourceTitle] : [],
      });
    }
  };

  const processedFeastIds = new Set();

  // 1. Страви зі святкового меню
  feastItems.forEach((entry) => {
    const recipe = recipes.find((r) => r.id === entry.recipeId);
    if (!recipe) return;
    processedFeastIds.add(recipe.id);
    const ratio =
      (Number(entry.servings) || recipe.servings) /
      (Number(recipe.servings) || 1);
    (recipe.ingredients || []).forEach((ing) =>
      addIngredientToMap(ing, ratio, recipe.title)
    );
  });

  // 2. Рецепти, додані кнопкою «Додати інгредієнти до списку покупок»
  recipeShoppingEntries.forEach((entry) => {
    if (entry.recipeId && processedFeastIds.has(entry.recipeId)) return;
    const liveRecipe = entry.recipeId
      ? recipes.find((r) => r.id === entry.recipeId)
      : null;

    if (liveRecipe && entry.useAllIngredients) {
      const ratio =
        (Number(entry.servings) || liveRecipe.servings) /
        (Number(liveRecipe.servings) || 1);
      (liveRecipe.ingredients || []).forEach((ing) =>
        addIngredientToMap(ing, ratio, liveRecipe.title)
      );
    } else if (Array.isArray(entry.ingredients)) {
      entry.ingredients.forEach((ing) =>
        addIngredientToMap(ing, 1, entry.recipeTitle || liveRecipe?.title || '')
      );
    }
  });

  return Array.from(map.values()).map((item) => {
    const { displayAmount, displayUnit } = formatMergedMeasure(
      item.group,
      item.unitLabel,
      item.numericValue,
      item.rawAmount
    );
    return {
      key: item.key,
      name: item.name,
      unit: displayUnit,
      displayAmount,
      sources: item.sources,
    };
  });
}

/**
 * Зворотна сумісність із попередньою назвою функції
 */
export function buildFeastShoppingItems(feastItems, recipes) {
  return buildUnifiedShoppingList(feastItems, recipes, []);
}

/**
 * Орієнтовний обсяг зайнятої пам'яті localStorage додатком «Книга смаків» у КБ
 */
export function getLocalStorageUsageKb() {
  try {
    let bytes = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('zastillia_')) {
        const v = window.localStorage.getItem(k) || '';
        bytes += (k.length + v.length) * 2;
      }
    }
    return Math.max(1, Math.round(bytes / 1024));
  } catch {
    return 0;
  }
}

/**
 * Орієнтовний розмір Base64 Data URL у кілобайтах
 */
export function estimateBase64Kb(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    return 0;
  }
  return Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
}

/**
 * Адаптивне стиснення завантаженого користувачем фото у компактний Base64 (JPEG)
 * для безпечного збереження в localStorage без переповнення пам'яті
 */
export function compressImageFile(file, maxWidth = 800, maxKb = 140) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Оберіть файл зображення (JPG, PNG, WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не вдалося прочитати файл зображення.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Файл не є коректним зображенням.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        // Білий фон для прозорих PNG перед конвертацією в JPEG
        ctx.fillStyle = '#FDFBF7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const qualities = [0.76, 0.64, 0.52, 0.42];
        let result = canvas.toDataURL('image/jpeg', qualities[0]);
        for (let i = 1; i < qualities.length; i += 1) {
          if (estimateBase64Kb(result) <= maxKb) break;
          result = canvas.toDataURL('image/jpeg', qualities[i]);
        }
        resolve(result);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Форматування рецепта у зручний текст для надсилання в месенджери (Telegram, Viber, WhatsApp)
 */
export function formatRecipeAsText(recipe, targetServings = recipe.servings) {
  const ingLines = (recipe.ingredients || [])
    .map((ing) => {
      const qty = scaleIngredientAmount(ing.amount, recipe.servings, targetServings);
      const measure = [qty, ing.unit].filter(Boolean).join(' ');
      return `• ${ing.name}${measure ? ` — ${measure}` : ''}`;
    })
    .join('\n');

  const stepLines = (recipe.steps || [])
    .map((step, i) => `${i + 1}. ${step.text}`)
    .join('\n');

  return [
    `🍽️ ${recipe.title}`,
    `⏱ Час приготування: ${formatCookTime(recipe.cookTime)} | 👥 Порцій: ${targetServings}`,
    '',
    '📝 Інгредієнти:',
    ingLines,
    '',
    '👩‍🍳 Приготування:',
    stepLines,
    recipe.notes ? `\n💡 Секрет: ${recipe.notes}` : '',
    '',
    'Збережено в додатку "Книга смаків"',
  ]
    .filter((line) => line !== null && line !== undefined)
    .join('\n');
}

/**
 * Автоматичне розпізнавання згадок часу у тексті кроку приготування (сек, хв, год)
 * Приклади: "25 хвилин", "15 хв", "3–4 хвилини", "1 годину", "1 год 20 хв", "30 сек"
 */
export function extractStepDurationSeconds(step) {
  const text = typeof step === 'string' ? step : step?.text || '';
  const explicitMin =
    typeof step === 'object' ? Number(step?.timerMinutes) || 0 : 0;

  let totalSeconds = 0;

  if (text) {
    const parseNum = (raw) => Number(String(raw || '0').replace(',', '.')) || 0;

    // Години (напр. "1 годину", "1,5 год", "2 години", "1 hour")
    const hourMatch = text.match(
      /(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*(?:год(?:ин[иу]?|\.)?|час(?:а|ов)?|hours?|hrs?)(?!\p{L})/iu
    );
    if (hourMatch) {
      const val = parseNum(hourMatch[2] || hourMatch[1]);
      totalSeconds += Math.round(val * 3600);
    }

    // Хвилини (напр. "25 хвилин", "15 хв", "3–4 хвилини", "10 min")
    const minMatch = text.match(
      /(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*(?:хв(?:илин[иу]?|\.)?|мин(?:ут[ыу]?|\.)?|mins?|minutes?)(?!\p{L})/iu
    );
    if (minMatch) {
      const val = parseNum(minMatch[2] || minMatch[1]);
      totalSeconds += Math.round(val * 60);
    }

    // Секунди (напр. "30 сек", "45 секунд", "20 sec")
    const secMatch = text.match(
      /(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*(?:сек(?:унд[иу]?|\.)?|secs?|seconds?)(?!\p{L})/iu
    );
    if (secMatch) {
      const val = parseNum(secMatch[2] || secMatch[1]);
      totalSeconds += Math.round(val);
    }
  }

  if (totalSeconds > 0) {
    return Math.min(totalSeconds, 12 * 3600);
  }
  if (explicitMin > 0) {
    return Math.round(explicitMin * 60);
  }
  return 0;
}

/**
 * Форматування таймера зворотного відліку: 1500 -> "25:00", 3665 -> "01:01:05"
 */
export function formatCountdown(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(
      s
    ).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Приємний звуковий сигнал (Web Audio API) для кухонного таймера
 */
export function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    // Два м'які мелодійні акорди, добре чутні на кухні
    const pattern = [
      { freq: 587.33, offset: 0 },
      { freq: 739.99, offset: 0.14 },
      { freq: 880.0, offset: 0.28 },
      { freq: 587.33, offset: 0.72 },
      { freq: 739.99, offset: 0.86 },
      { freq: 880.0, offset: 1.0 },
    ];
    pattern.forEach(({ freq, offset }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + offset;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Ігноруємо, якщо браузер заблокував звук
  }
}

/**
 * Повний сигнал завершення таймера: звук (Web Audio API) + вібрація Android
 */
export function triggerTimerAlarm() {
  playTimerChime();
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([500, 200, 500, 200, 500]);
    }
  } catch {
    // Ігноруємо на пристроях без підтримки вібрації
  }
}

/**
 * Надійне копіювання тексту у буфер обміну з фолбеком для Android WebView
 */
export async function copyTextToClipboard(text) {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Переходимо до фолбеку через textarea
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch {
    return false;
  }
}
