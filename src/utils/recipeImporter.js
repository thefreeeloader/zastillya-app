import { UNITS, CATEGORIES, DIFFICULTIES } from '../data/initialRecipes';

export const GEMINI_MODEL = 'gemini-2.5-flash';
export const GEMINI_KEY_STORAGE = 'zastillia_gemini_key_v1';

const VALID_CATEGORY_IDS = CATEGORIES.filter((c) => c.id !== 'all').map(
  (c) => c.id
);

const makeId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * Визначення платформи за посиланням
 */
export function detectRecipePlatform(rawUrl) {
  const url = (rawUrl || '').trim().toLowerCase();
  if (!url) return 'unknown';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com') || url.includes('instagr.am')) return 'instagram';
  if (/^https?:\/\//.test(url)) return 'website';
  return 'unknown';
}

export function getPlatformLabel(platform) {
  switch (platform) {
    case 'youtube':
      return 'YouTube';
    case 'tiktok':
      return 'TikTok';
    case 'instagram':
      return 'Instagram';
    case 'website':
      return 'Кулінарний сайт';
    default:
      return 'Посилання';
  }
}

/**
 * Витягує YouTube Video ID із будь-якого формату посилання (watch, youtu.be, shorts)
 */
export function extractYouTubeId(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.replace(/^\//, '').split('/')[0] || null;
    }
    if (u.pathname.startsWith('/shorts/')) {
      return u.pathname.split('/shorts/')[1]?.split('/')[0] || null;
    }
    if (u.pathname.startsWith('/embed/')) {
      return u.pathname.split('/embed/')[1]?.split('/')[0] || null;
    }
    return u.searchParams.get('v');
  } catch {
    return null;
  }
}

/**
 * Декодування HTML-сутностей (&quot;, &amp;, &#39;, тощо)
 */
function decodeHtml(text) {
  if (!text) return '';
  if (typeof document !== 'undefined') {
    const ta = document.createElement('textarea');
    ta.innerHTML = String(text);
    return ta.value.trim();
  }
  return String(text)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

/**
 * Парсер тривалості ISO-8601 (PT1H25M -> 85 хв)
 */
function parseIsoDurationToMinutes(iso) {
  if (!iso || typeof iso !== 'string') return 0;
  const match = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!match) return 0;
  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0);
  const mins = Number(match[3] || 0);
  return days * 1440 + hours * 60 + mins;
}

/**
 * Автоматичний пошук часу таймера (в хвилинах) у тексті кроку
 */
function detectTimerMinutes(text) {
  if (!text) return 0;
  const minMatch = text.match(/(\d{1,3})\s*(?:хв|хвилин|мин|минут|min)/i);
  if (minMatch) return Math.min(360, Number(minMatch[1]) || 0);
  const hourMatch = text.match(/(\d{1,2})\s*(?:год|годин|час|hour)/i);
  if (hourMatch) return Math.min(360, (Number(hourMatch[1]) || 0) * 60);
  return 0;
}

/**
 * Мапінг одиниць виміру (укр/рос/англ) у стандартний набір додатку
 */
function normalizeParsedUnit(rawUnit) {
  const u = (rawUnit || '').trim().toLowerCase().replace(/\.$/, '');
  if (!u) return 'шт.';
  if (['г', 'гр', 'грам', 'грами', 'грамів', 'грамм', 'g', 'gr', 'gram', 'grams'].includes(u)) return 'г';
  if (['кг', 'кілограм', 'kg', 'kilogram'].includes(u)) return 'кг';
  if (['мл', 'мілілітр', 'ml'].includes(u)) return 'мл';
  if (['л', 'літр', 'літри', 'литр', 'l', 'liter', 'litre'].includes(u)) return 'л';
  if (['шт', 'штук', 'штуки', 'зубч', 'зуб', 'зубчик', 'зубчики', 'зубчиків', 'pc', 'pcs', 'piece', 'pieces', 'clove', 'cloves'].includes(u)) return 'шт.';
  if (['ст. л', 'ст.л', 'ст л', 'столова ложка', 'столові ложки', 'столових ложок', 'tbsp', 'tablespoon', 'tablespoons'].includes(u)) return 'ст. л.';
  if (['ч. л', 'ч.л', 'ч л', 'чайна ложка', 'чайні ложки', 'чайних ложок', 'tsp', 'teaspoon', 'teaspoons'].includes(u)) return 'ч. л.';
  if (['за смаком', 'по вкусу', 'дрібка', 'щіпка', 'щепотка', 'to taste', 'pinch'].includes(u)) return 'за смаком';
  return UNITS.includes(rawUnit) ? rawUnit : 'шт.';
}

/**
 * Розумний розбір рядка інгредієнта на { id, name, amount, unit }
 * Приклади:
 *  "Борошно пшеничне — 300 г" -> { name: "Борошно пшеничне", amount: "300", unit: "г" }
 *  "2 ст. л. олії" -> { name: "Олії", amount: "2", unit: "ст. л." }
 *  "Сіль та перець за смаком" -> { name: "Сіль та перець", amount: "", unit: "за смаком" }
 */
export function parseIngredientLine(rawLine) {
  const cleaned = decodeHtml(rawLine)
    .replace(/^[\s•●▪◦\-–—*✓✔☑✅☐⬜\d.)]+/, (m) => {
      // Зберігаємо початкове число, якщо це кількість (напр. "200 г борошна"), а не нумерація "1."
      if (/^\s*\d+[.,]?\d*\s*$/.test(m)) return m;
      if (/^\s*\d+\)\s*/.test(m) || /^\s*\d+\.\s+/.test(m)) return '';
      return m.replace(/^[\s•●▪◦\-–—*✓✔☑✅☐⬜]+/, '');
    })
    .trim();

  if (!cleaned) return null;

  // Перевірка "за смаком" / "по вкусу"
  if (/(за смаком|по вкусу|to taste)/i.test(cleaned)) {
    const name = cleaned
      .replace(/[-–—:]?\s*(за смаком|по вкусу|to taste)/gi, '')
      .trim();
    return {
      id: makeId('ing'),
      name: name || cleaned,
      amount: '',
      unit: 'за смаком',
    };
  }

  const unitPattern =
    '(ст\\.?\\s*л\\.?|ч\\.?\\s*л\\.?|кг|гр\\.?|г|мл|л|шт\\.?|зубч\\.?|зуб\\.?|дрібк\\w*|щіпк\\w*|tbsp|tsp|kg|ml|g|l|pcs?)';

  // Формат A: "Назва — 300 г" або "Назва: 2 шт."
  const trailingMatch = cleaned.match(
    new RegExp(
      `^(.+?)[\\s–—:-]+(\\d+(?:[.,/]\\d+)?)\\s*${unitPattern}?\\s*$`,
      'i'
    )
  );
  if (trailingMatch) {
    const [, namePart, qtyPart, unitPart] = trailingMatch;
    return {
      id: makeId('ing'),
      name: namePart.replace(/[-–—:,]+$/, '').trim(),
      amount: qtyPart.replace(',', '.'),
      unit: normalizeParsedUnit(unitPart),
    };
  }

  // Формат B: "300 г борошна" або "2 ст. л. олії" або "4 яйця"
  const leadingMatch = cleaned.match(
    new RegExp(
      `^(\\d+(?:[.,/]\\d+)?)\\s*${unitPattern}?\\s+(.+)$`,
      'i'
    )
  );
  if (leadingMatch) {
    const [, qtyPart, unitPart, namePart] = leadingMatch;
    const capitalized =
      namePart.charAt(0).toUpperCase() + namePart.slice(1);
    return {
      id: makeId('ing'),
      name: capitalized.trim(),
      amount: qtyPart.replace(',', '.'),
      unit: normalizeParsedUnit(unitPart),
    };
  }

  return {
    id: makeId('ing'),
    name: cleaned,
    amount: '',
    unit: 'за смаком',
  };
}

/**
 * Автоматичний вибір української категорії за ключовими словами
 */
export function guessCategory(text) {
  const t = (text || '').toLowerCase();
  if (/(борщ|суп|юшк|солянк|бульйон|бограч|окрошк|капусняк|soup|broth)/.test(t)) {
    return 'Перші страви';
  }
  if (/(сирник|омлет|яєчн|млинц|оладк|каша|снідан|завтрак|pancake|breakfast|toast)/.test(t)) {
    return 'Сніданки';
  }
  if (/(салат|олів|шуб|цезар|вінегрет|salad)/.test(t)) {
    return 'Салати';
  }
  if (/(торт|пиріг|медівник|кекс|печив|десерт|випічк|тістечк|булочк|круасан|чізкейк|cake|dessert|pie|cookie|brownie)/.test(t)) {
    return 'Випічка та десерти';
  }
  if (/(святков|новорічн|різдв|великд|застілл|закуск|рулет|канапк)/.test(t)) {
    return 'Святковий стіл';
  }
  return 'Основні страви';
}

/**
 * Парсер довільного тексту (опису YouTube / TikTok / Instagram / кулінарної нотатки)
 * у структуровані інгредієнти та кроки приготування
 */
export function parseRecipeFromText(rawText, fallbackTitle = '') {
  const text = decodeHtml(rawText || '');
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let mode = 'auto'; // 'auto' | 'ingredients' | 'steps'
  const ingredients = [];
  const steps = [];
  let detectedTitle = fallbackTitle;
  let detectedTime = 0;
  let detectedServings = 4;

  const ingHeaderRe = /^(інгредієнти|ингредиенты|продукти|продукты|склад|состав|ingredients|нам знадобиться|потрібно)\s*:?$/i;
  const stepHeaderRe = /^(приготування|приготовление|кроки|шаги|рецепт|спосіб приготування|инструкция|instructions|directions|method)\s*:?$/i;
  const noiseRe = /^(https?:\/\/|#|підписуйтесь|подписывайтесь|ставте лайк|ставьте лайк|instagram|tiktok|youtube|telegram|music|музика)/i;

  lines.forEach((line, index) => {
    if (noiseRe.test(line)) return;

    if (!detectedTime) {
      const timeHit = line.match(/(?:час|время|time)[^0-9]{0,12}(\d{1,3})\s*(?:хв|мин|min)/i);
      if (timeHit) detectedTime = Number(timeHit[1]) || 0;
    }

    const servHit = line.match(/(?:порці|порци|servings?)[^0-9]{0,10}(\d{1,2})/i);
    if (servHit) detectedServings = Math.max(1, Number(servHit[1]) || 4);

    if (ingHeaderRe.test(line.replace(/[^\p{L}\s:]/gu, '').trim())) {
      mode = 'ingredients';
      return;
    }
    if (stepHeaderRe.test(line.replace(/[^\p{L}\s:]/gu, '').trim())) {
      mode = 'steps';
      return;
    }

    if (!detectedTitle && index === 0 && line.length <= 90 && !/^\d/.test(line)) {
      detectedTitle = line.replace(/^[🍽️🥘🍲🥗🍰🧁🥞✨🔥❤️]+\s*/, '');
      return;
    }

    const looksLikeIngredient =
      /(?:\d+\s*(?:г|гр|кг|мл|л|шт|ст\.?\s*л|ч\.?\s*л|зуб|tbsp|tsp|g|kg|ml)|за смаком|по вкусу)/i.test(
        line
      ) && line.length <= 95;

    if (mode === 'ingredients' || (mode === 'auto' && looksLikeIngredient)) {
      const parsed = parseIngredientLine(line);
      if (parsed && parsed.name) ingredients.push(parsed);
      return;
    }

    if (mode === 'steps' || (mode === 'auto' && line.length > 35)) {
      const cleanStep = line.replace(/^\d+[.)]\s*/, '').trim();
      if (cleanStep.length >= 8) {
        steps.push({
          id: makeId('step'),
          text: cleanStep,
          timerMinutes: detectTimerMinutes(cleanStep),
        });
      }
    }
  });

  return {
    title: detectedTitle || fallbackTitle || 'Імпортований рецепт',
    category: guessCategory(`${detectedTitle} ${text.slice(0, 400)}`),
    description: lines
      .filter((l) => !noiseRe.test(l) && l.length > 20 && l.length < 220)
      .slice(0, 1)
      .join(' '),
    cookTime: detectedTime || 35,
    servings: detectedServings || 4,
    ingredients:
      ingredients.length > 0
        ? ingredients
        : [{ id: makeId('ing'), name: '', amount: '', unit: 'г' }],
    steps:
      steps.length > 0
        ? steps
        : [{ id: makeId('step'), text: '', timerMinutes: 0 }],
  };
}

/**
 * Універсальний HTTP-запит:
 * 1) На Android APK (Capacitor) використовує нативний CapacitorHttp без CORS-обмежень
 * 2) У браузері пробує прямий fetch, а за потреби — публічні CORS-проксі
 */
async function fetchTextSmart(targetUrl, allowCorsProxy = true) {
  // 1. Нативний CapacitorHttp (працює на Android APK без CORS!)
  const capHttp = window?.Capacitor?.Plugins?.CapacitorHttp;
  if (capHttp && typeof capHttp.get === 'function') {
    try {
      const res = await capHttp.get({
        url: targetUrl,
        headers: {
          'Accept-Language': 'uk-UA,uk;q=0.9,en;q=0.8',
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 13; SM-A528B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        },
        connectTimeout: 12000,
        readTimeout: 12000,
      });
      if (res && res.status >= 200 && res.status < 400 && res.data) {
        return typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
      }
    } catch {
      // Фолбек нижче
    }
  }

  // 2. Прямий fetch (для CORS-дружніх API, напр. oEmbed)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(targetUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      return await res.text();
    }
  } catch {
    // Йдемо до проксі
  }

  if (!allowCorsProxy) return null;

  // 3. Публічні CORS-проксі для вебверсії у браузері
  const proxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
    `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`,
  ];

  for (const proxyUrl of proxies) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 11000);
      const res = await fetch(proxyUrl, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const txt = await res.text();
        if (txt && txt.length > 60) return txt;
      }
    } catch {
      // Наступний проксі
    }
  }

  return null;
}

/**
 * Отримання очищеного тексту/Markdown сторінки через безкоштовний проксі Jina Reader (r.jina.ai)
 */
async function fetchViaJinaReader(targetUrl) {
  const readerUrl = `https://r.jina.ai/${targetUrl}`;
  const capHttp = window?.Capacitor?.Plugins?.CapacitorHttp;
  if (capHttp && typeof capHttp.get === 'function') {
    try {
      const res = await capHttp.get({
        url: readerUrl,
        headers: {
          Accept: 'text/plain',
          'X-Return-Format': 'markdown',
        },
        connectTimeout: 14000,
        readTimeout: 14000,
      });
      if (res && res.status >= 200 && res.status < 400 && typeof res.data === 'string' && res.data.length > 80) {
        return res.data;
      }
    } catch {
      // Фолбек на fetch
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 13000);
    const res = await fetch(readerUrl, {
      headers: { Accept: 'text/plain' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const txt = await res.text();
      if (txt && txt.length > 80) return txt;
    }
  } catch {
    // Ігноруємо помилку мережі
  }
  return null;
}

/**
 * Витягує чистий читабельний текст із HTML для передачі в Gemini AI
 */
function extractReadableTextFromHtml(html) {
  if (!html) return '';
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const title =
      doc.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
      doc.title ||
      '';
    const desc =
      doc
        .querySelector('meta[property="og:description"]')
        ?.getAttribute('content') ||
      doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
      '';

    doc
      .querySelectorAll('script, style, noscript, svg, nav, footer, header, iframe, form')
      .forEach((el) => el.remove());

    const bodyText = (doc.body?.innerText || doc.body?.textContent || '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return [title ? `Title: ${title}` : '', desc ? `Description: ${desc}` : '', bodyText]
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 12000);
  } catch {
    return '';
  }
}

/**
 * Відправка запиту до Google Gemini API (gemini-2.5-flash) із поверненням чистого JSON рецепта
 */
export async function parseRecipeWithGemini({
  apiKey,
  sourceText = '',
  sourceUrl = '',
  fallbackTitle = '',
  fallbackImage = '',
  lang = 'uk',
}) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error(
      lang === 'en'
        ? 'Gemini API Key is not configured.'
        : 'Не вказано Gemini API Key.'
    );
  }

  const targetLanguage = lang === 'en' ? 'English' : 'Ukrainian';
  const trimmedSource = String(sourceText || '').trim().slice(0, 14000);

  const prompt = `You are a culinary recipe extractor. Extract a complete, accurate recipe from the provided text and/or URL metadata and return ONLY a single valid JSON object (no markdown, no explanation).

Output language for title, description, ingredient names, steps, notes, and tags: ${targetLanguage}.
HOWEVER, the fields "category", "difficulty", and ingredient "unit" MUST strictly use these exact internal values:
- "category": one of ${JSON.stringify(VALID_CATEGORY_IDS)}
- "difficulty": one of ${JSON.stringify(DIFFICULTIES)}
- ingredient "unit": one of ${JSON.stringify(UNITS)}

JSON schema to return:
{
  "title": "string (dish name)",
  "category": "string (one of the allowed internal category values)",
  "description": "string (1-2 appetizing sentences)",
  "cookTime": number (total minutes, integer >= 1),
  "servings": number (integer >= 1, default 4),
  "calories": number or null (kcal per serving if mentioned, otherwise null),
  "difficulty": "Легко" | "Середньо" | "Складно",
  "ingredients": [
    {
      "name": "string (ingredient name without amount/unit)",
      "amount": "string (numeric value like '200', '1.5', or '' if unit is 'за смаком')",
      "unit": "г" | "кг" | "мл" | "л" | "шт." | "ст. л." | "ч. л." | "за смаком"
    }
  ],
  "steps": [
    {
      "text": "string (clear cooking instruction)",
      "timerMinutes": number (integer minutes if this step mentions cooking/baking/boiling time, else 0)
    }
  ],
  "notes": "string (chef tips, serving advice, or empty string)",
  "tags": ["string"]
}

Rules:
- Split every ingredient cleanly into name, numeric amount (convert fractions like 1/2 to 0.5), and one of the allowed units.
- Never invent a completely unrelated dish; stay faithful to the source text.
${sourceUrl ? `Source URL: ${sourceUrl}` : ''}
${fallbackTitle ? `Known title: ${fallbackTitle}` : ''}

Source content:
"""
${trimmedSource}
"""`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    cleanKey
  )}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  };

  let status = 0;
  let data = null;

  const capHttp = window?.Capacitor?.Plugins?.CapacitorHttp;
  if (capHttp && typeof capHttp.post === 'function') {
    const res = await capHttp.post({
      url: endpoint,
      headers: { 'Content-Type': 'application/json' },
      data: payload,
      connectTimeout: 25000,
      readTimeout: 25000,
    });
    status = res.status || 0;
    data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
  } else {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28000);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    status = res.status;
    data = await res.json().catch(() => null);
  }

  if (status < 200 || status >= 300) {
    const apiMsg = data?.error?.message || '';
    if (status === 400 || status === 401 || status === 403) {
      throw new Error(
        lang === 'en'
          ? `Invalid Gemini API Key (${apiMsg || status}). Check your key in Settings.`
          : `Невірний Gemini API Key (${apiMsg || status}). Перевірте ключ у Налаштуваннях.`
      );
    }
    if (status === 429) {
      throw new Error(
        lang === 'en'
          ? 'Gemini API rate limit reached. Please try again in a minute.'
          : 'Перевищено ліміт запитів Gemini API. Спробуйте через хвилину.'
      );
    }
    throw new Error(
      lang === 'en'
        ? `Gemini API error (${status}): ${apiMsg || 'try again later'}`
        : `Помилка Gemini API (${status}): ${apiMsg || 'спробуйте ще раз'}`
    );
  }

  const rawText =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim() || '';

  if (!rawText) {
    throw new Error(
      lang === 'en'
        ? 'Gemini returned an empty response.'
        : 'Gemini повернув порожню відповідь.'
    );
  }

  const jsonCleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(jsonCleaned);
  } catch {
    const objMatch = jsonCleaned.match(/\{[\s\S]*\}/);
    if (!objMatch) {
      throw new Error(
        lang === 'en'
          ? 'Could not parse JSON returned by Gemini.'
          : 'Не вдалося розібрати JSON від Gemini.'
      );
    }
    parsed = JSON.parse(objMatch[0]);
  }

  const ingredients = (Array.isArray(parsed.ingredients) ? parsed.ingredients : [])
    .map((item) => {
      if (!item) return null;
      if (typeof item === 'string') return parseIngredientLine(item);
      const name = String(item.name || '').trim();
      if (!name) return null;
      const unit = normalizeParsedUnit(item.unit);
      const rawAmount =
        unit === 'за смаком'
          ? ''
          : String(item.amount ?? '')
              .replace(',', '.')
              .replace(/[^\d.]/g, '')
              .trim();
      return {
        id: makeId('ing'),
        name,
        amount: rawAmount,
        unit,
      };
    })
    .filter(Boolean);

  const steps = (Array.isArray(parsed.steps) ? parsed.steps : [])
    .map((s) => {
      const text =
        typeof s === 'string' ? s.trim() : String(s?.text || '').trim();
      if (!text) return null;
      const timer =
        typeof s === 'object' && Number(s?.timerMinutes) > 0
          ? Math.min(360, Math.round(Number(s.timerMinutes)))
          : detectTimerMinutes(text);
      return {
        id: makeId('step'),
        text,
        timerMinutes: timer,
      };
    })
    .filter(Boolean);

  const category = VALID_CATEGORY_IDS.includes(parsed.category)
    ? parsed.category
    : guessCategory(`${parsed.title || fallbackTitle} ${trimmedSource.slice(0, 300)}`);

  const difficulty = DIFFICULTIES.includes(parsed.difficulty)
    ? parsed.difficulty
    : steps.length > 6
    ? 'Середньо'
    : 'Легко';

  const sourceLine = sourceUrl
    ? `${lang === 'en' ? 'Source' : 'Джерело'}: ${sourceUrl}`
    : '';
  const combinedNotes = [String(parsed.notes || '').trim(), sourceLine]
    .filter(Boolean)
    .join('\n');

  const tags = Array.isArray(parsed.tags)
    ? parsed.tags
        .map((t) => String(t || '').trim().replace(/^#/, ''))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return {
    title:
      String(parsed.title || '').trim() ||
      fallbackTitle ||
      (lang === 'en' ? 'Imported Recipe' : 'Імпортований рецепт'),
    category,
    description: String(parsed.description || '').trim(),
    image: fallbackImage || '',
    cookTime: Math.max(1, Math.round(Number(parsed.cookTime) || 35)),
    servings: Math.max(1, Math.min(50, Math.round(Number(parsed.servings) || 4))),
    calories:
      Number(parsed.calories) > 0 ? Math.round(Number(parsed.calories)) : '',
    difficulty,
    isFestive: category === 'Святковий стіл',
    notes: combinedNotes,
    tags,
    ingredients:
      ingredients.length > 0
        ? ingredients
        : [{ id: makeId('ing'), name: '', amount: '', unit: 'г' }],
    steps:
      steps.length > 0
        ? steps
        : [{ id: makeId('step'), text: '', timerMinutes: 0 }],
    parsedBy: 'gemini',
    importQuality: ingredients.length > 0 && steps.length > 0 ? 'full' : 'partial',
  };
}

/**
 * Розбір вставленого тексту / опису відео через Gemini 2.5 Flash (якщо є ключ) або локально
 */
export async function importRecipeFromText(rawText, options = {}) {
  const {
    geminiApiKey = '',
    fallbackTitle = '',
    fallbackImage = '',
    sourceUrl = '',
    lang = 'uk',
    onStatus,
  } = options;

  const text = String(rawText || '').trim();
  if (!text) {
    throw new Error(
      lang === 'en'
        ? 'Please paste recipe text or video description.'
        : 'Вставте текст рецепта або опис відео.'
    );
  }

  if (geminiApiKey.trim()) {
    onStatus?.('gemini');
    return await parseRecipeWithGemini({
      apiKey: geminiApiKey,
      sourceText: text,
      sourceUrl,
      fallbackTitle,
      fallbackImage,
      lang,
    });
  }

  const parsed = parseRecipeFromText(text, fallbackTitle);
  return {
    ...parsed,
    image: fallbackImage || '',
    notes: sourceUrl
      ? `${lang === 'en' ? 'Source' : 'Джерело'}: ${sourceUrl}`
      : '',
    parsedBy: 'local',
    importQuality:
      parsed.ingredients.some((i) => i.name) && parsed.steps.some((s) => s.text)
        ? 'full'
        : 'partial',
  };
}

/**
 * Пошук об'єкта Schema.org Recipe всередині JSON-LD
 */
function findRecipeSchema(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findRecipeSchema(item);
      if (found) return found;
    }
    return null;
  }

  const rawType = node['@type'];
  const types = Array.isArray(rawType) ? rawType : rawType ? [rawType] : [];
  if (types.some((t) => String(t).toLowerCase() === 'recipe')) {
    return node;
  }

  if (Array.isArray(node['@graph'])) {
    return findRecipeSchema(node['@graph']);
  }

  return null;
}

function extractImageFromSchema(imgField) {
  if (!imgField) return '';
  if (typeof imgField === 'string') return imgField;
  if (Array.isArray(imgField)) {
    for (const item of imgField) {
      const url = extractImageFromSchema(item);
      if (url) return url;
    }
    return '';
  }
  if (typeof imgField === 'object') {
    return imgField.url || imgField.contentUrl || '';
  }
  return '';
}

function extractStepsFromSchema(instructions) {
  const result = [];
  const walk = (node) => {
    if (!node) return;
    if (typeof node === 'string') {
      node
        .split(/\r?\n+/)
        .map((s) => decodeHtml(s).trim())
        .filter((s) => s.length > 4)
        .forEach((s) =>
          result.push({
            id: makeId('step'),
            text: s,
            timerMinutes: detectTimerMinutes(s),
          })
        );
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node === 'object') {
      if (Array.isArray(node.itemListElement)) {
        walk(node.itemListElement);
        return;
      }
      const txt = decodeHtml(node.text || node.name || '');
      if (txt.length > 4) {
        result.push({
          id: makeId('step'),
          text: txt,
          timerMinutes: detectTimerMinutes(txt),
        });
      }
    }
  };
  walk(instructions);
  return result;
}

/**
 * Парсинг HTML кулінарного сайту (JSON-LD Recipe + OpenGraph)
 */
function parseHtmlDocument(html, sourceUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  // 1. Пошук Schema.org Recipe у JSON-LD
  const scripts = Array.from(
    doc.querySelectorAll('script[type="application/ld+json"]')
  );
  for (const script of scripts) {
    try {
      const parsed = JSON.parse(script.textContent || '');
      const recipeNode = findRecipeSchema(parsed);
      if (recipeNode) {
        const title = decodeHtml(recipeNode.name || '');
        const description = decodeHtml(recipeNode.description || '');
        const image = extractImageFromSchema(recipeNode.image);
        const totalMin =
          parseIsoDurationToMinutes(recipeNode.totalTime) ||
          parseIsoDurationToMinutes(recipeNode.cookTime) +
            parseIsoDurationToMinutes(recipeNode.prepTime) ||
          40;

        const yieldRaw = Array.isArray(recipeNode.recipeYield)
          ? recipeNode.recipeYield[0]
          : recipeNode.recipeYield;
        const yieldMatch = String(yieldRaw || '').match(/\d+/);
        const servings = yieldMatch ? Math.max(1, Number(yieldMatch[0])) : 4;

        const calRaw = recipeNode.nutrition?.calories || '';
        const calMatch = String(calRaw).match(/\d+/);
        const calories = calMatch ? Number(calMatch[0]) : '';

        const rawIngredients = Array.isArray(recipeNode.recipeIngredient)
          ? recipeNode.recipeIngredient
          : [];
        const ingredients = rawIngredients
          .map(parseIngredientLine)
          .filter(Boolean);

        const steps = extractStepsFromSchema(recipeNode.recipeInstructions);

        const categoryText = [
          title,
          Array.isArray(recipeNode.recipeCategory)
            ? recipeNode.recipeCategory.join(' ')
            : recipeNode.recipeCategory || '',
          Array.isArray(recipeNode.keywords)
            ? recipeNode.keywords.join(' ')
            : recipeNode.keywords || '',
        ].join(' ');

        return {
          title: title || 'Імпортований рецепт',
          category: guessCategory(categoryText),
          description,
          image,
          cookTime: totalMin,
          servings,
          calories,
          difficulty: steps.length > 6 ? 'Середньо' : 'Легко',
          notes: `Джерело: ${sourceUrl}`,
          ingredients:
            ingredients.length > 0
              ? ingredients
              : [{ id: makeId('ing'), name: '', amount: '', unit: 'г' }],
          steps:
            steps.length > 0
              ? steps
              : [{ id: makeId('step'), text: '', timerMinutes: 0 }],
          importQuality: ingredients.length > 0 && steps.length > 0 ? 'full' : 'partial',
        };
      }
    } catch {
      // Невалідний JSON-LD блок — пропускаємо
    }
  }

  // 2. Фолбек на OpenGraph (og:title, og:description, og:image)
  const getMeta = (sel) =>
    doc.querySelector(sel)?.getAttribute('content')?.trim() || '';
  const ogTitle =
    getMeta('meta[property="og:title"]') ||
    getMeta('meta[name="twitter:title"]') ||
    doc.title ||
    '';
  const ogDesc =
    getMeta('meta[property="og:description"]') ||
    getMeta('meta[name="description"]') ||
    '';
  const ogImage =
    getMeta('meta[property="og:image"]') ||
    getMeta('meta[name="twitter:image"]') ||
    '';

  if (ogTitle || ogDesc) {
    const parsedFromDesc = parseRecipeFromText(ogDesc, decodeHtml(ogTitle));
    return {
      ...parsedFromDesc,
      title: decodeHtml(ogTitle) || parsedFromDesc.title,
      image: ogImage,
      calories: '',
      difficulty: 'Легко',
      notes: `Джерело: ${sourceUrl}`,
      importQuality:
        parsedFromDesc.ingredients.some((i) => i.name) &&
        parsedFromDesc.steps.some((s) => s.text)
          ? 'full'
          : 'partial',
    };
  }

  return null;
}

/**
 * Головна функція: автоматичне зчитування рецепта за посиланням
 * (YouTube, TikTok, Instagram, кулінарні сайти) + розпізнавання через Gemini 2.5 Flash
 */
export async function importRecipeFromUrl(rawUrl, options = {}) {
  const { geminiApiKey = '', lang = 'uk', onStatus } = options;
  let cleanUrl = (rawUrl || '').trim();
  if (!cleanUrl) {
    throw new Error(
      lang === 'en'
        ? 'Please paste a recipe or video URL.'
        : 'Вставте посилання на рецепт.'
    );
  }
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }

  try {
    new URL(cleanUrl);
  } catch {
    throw new Error(
      lang === 'en'
        ? 'Invalid URL format. Please check the link.'
        : 'Некоректний формат посилання. Перевірте URL.'
    );
  }

  const platform = detectRecipePlatform(cleanUrl);
  const hasGemini = Boolean(geminiApiKey.trim());
  onStatus?.('fetching');

  const tryGeminiOrFallback = async ({
    sourceText,
    fallbackDraft,
    fallbackTitle,
    fallbackImage,
  }) => {
    if (!hasGemini || !sourceText || sourceText.trim().length < 25) {
      return fallbackDraft;
    }
    try {
      onStatus?.('gemini');
      const aiDraft = await parseRecipeWithGemini({
        apiKey: geminiApiKey,
        sourceText,
        sourceUrl: cleanUrl,
        fallbackTitle: fallbackTitle || fallbackDraft?.title || '',
        fallbackImage: fallbackImage || fallbackDraft?.image || '',
        lang,
      });
      return {
        ...aiDraft,
        platform,
        rawCaptionFound: true,
      };
    } catch (aiErr) {
      if (fallbackDraft) {
        return {
          ...fallbackDraft,
          aiWarning: aiErr.message,
        };
      }
      throw aiErr;
    }
  };

  // ==================== YOUTUBE ====================
  if (platform === 'youtube') {
    const videoId = extractYouTubeId(cleanUrl);
    let title = '';
    let author = '';
    let image = videoId
      ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
      : '';
    let descriptionText = '';

    // 1. oEmbed (швидко й без CORS через noembed.com / youtube oembed)
    const oembedRaw =
      (await fetchTextSmart(
        `https://noembed.com/embed?url=${encodeURIComponent(cleanUrl)}`,
        false
      )) ||
      (await fetchTextSmart(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(cleanUrl)}&format=json`,
        true
      ));

    if (oembedRaw) {
      try {
        const meta = JSON.parse(oembedRaw);
        title = meta.title || title;
        author = meta.author_name || '';
        if (meta.thumbnail_url) image = meta.thumbnail_url;
      } catch {}
    }

    // 2. Витягуємо повний опис відео (HTML або Jina Reader r.jina.ai)
    const pageHtml = await fetchTextSmart(cleanUrl, true);
    if (pageHtml) {
      const descMatch = pageHtml.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
      if (descMatch && descMatch[1]) {
        try {
          descriptionText = JSON.parse(`"${descMatch[1]}"`);
        } catch {
          descriptionText = descMatch[1].replace(/\\n/g, '\n');
        }
      }
      if (!title) {
        const tMatch = pageHtml.match(/<title>(.*?)<\/title>/i);
        if (tMatch) title = decodeHtml(tMatch[1].replace(/\s*-\s*YouTube$/i, ''));
      }
    }

    if (!descriptionText) {
      const jinaMd = await fetchViaJinaReader(cleanUrl);
      if (jinaMd) descriptionText = jinaMd.slice(0, 10000);
    }

    const parsed = parseRecipeFromText(descriptionText, title || 'Рецепт із YouTube');
    const hasStructured =
      parsed.ingredients.some((i) => i.name) && parsed.steps.some((s) => s.text);

    const localDraft = {
      ...parsed,
      title: title || parsed.title,
      image,
      calories: '',
      difficulty: 'Легко',
      notes: [
        author ? `Автор (YouTube): ${author}` : 'Джерело: YouTube',
        cleanUrl,
      ].join('\n'),
      platform,
      parsedBy: 'local',
      importQuality: hasStructured ? 'full' : 'partial',
      rawCaptionFound: Boolean(descriptionText),
    };

    const sourceBundle = [
      title ? `Video Title: ${title}` : '',
      author ? `Channel: ${author}` : '',
      descriptionText ? `Video Description:\n${descriptionText}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    return await tryGeminiOrFallback({
      sourceText: sourceBundle,
      fallbackDraft: localDraft,
      fallbackTitle: title,
      fallbackImage: image,
    });
  }

  // ==================== TIKTOK ====================
  if (platform === 'tiktok') {
    let title = '';
    let author = '';
    let image = '';

    const oembedRaw = await fetchTextSmart(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(cleanUrl)}`,
      true
    );
    if (oembedRaw) {
      try {
        const meta = JSON.parse(oembedRaw);
        title = meta.title || '';
        author = meta.author_name || '';
        image = meta.thumbnail_url || '';
      } catch {}
    }

    let jinaText = '';
    if (!title || title.length < 60) {
      const jinaMd = await fetchViaJinaReader(cleanUrl);
      if (jinaMd && !/captcha|verify to continue|log in to tiktok/i.test(jinaMd.slice(0, 600))) {
        jinaText = jinaMd.slice(0, 8000);
      }
    }

    const combinedCaption = [title, jinaText].filter(Boolean).join('\n\n');
    if (combinedCaption || image) {
      const parsed = parseRecipeFromText(
        combinedCaption,
        (title || '').slice(0, 70) || 'Рецепт із TikTok'
      );
      const localDraft = {
        ...parsed,
        title: parsed.title || 'Рецепт із TikTok',
        image,
        calories: '',
        difficulty: 'Легко',
        notes: [
          author ? `Автор (TikTok): @${author}` : 'Джерело: TikTok',
          cleanUrl,
        ].join('\n'),
        platform,
        parsedBy: 'local',
        importQuality: parsed.ingredients.some((i) => i.name) ? 'full' : 'partial',
        rawCaptionFound: Boolean(combinedCaption),
      };

      return await tryGeminiOrFallback({
        sourceText: combinedCaption,
        fallbackDraft: localDraft,
        fallbackTitle: (title || '').slice(0, 80),
        fallbackImage: image,
      });
    }

    return {
      title: lang === 'en' ? 'TikTok Recipe' : 'Рецепт із TikTok',
      category: 'Основні страви',
      description: '',
      image: '',
      cookTime: 30,
      servings: 4,
      calories: '',
      difficulty: 'Легко',
      notes: `TikTok: ${cleanUrl}`,
      ingredients: [{ id: makeId('ing'), name: '', amount: '', unit: 'г' }],
      steps: [{ id: makeId('step'), text: '', timerMinutes: 0 }],
      platform,
      parsedBy: 'local',
      importQuality: 'manual_text_needed',
      rawCaptionFound: false,
    };
  }

  // ==================== INSTAGRAM ====================
  if (platform === 'instagram') {
    const [html, jinaMd] = await Promise.all([
      fetchTextSmart(cleanUrl, true),
      fetchViaJinaReader(cleanUrl),
    ]);

    const fromHtml = html ? parseHtmlDocument(html, cleanUrl) : null;
    const validHtml =
      fromHtml &&
      fromHtml.title &&
      !/login|instagram/i.test(fromHtml.title.trim())
        ? fromHtml
        : null;
    const validJina =
      jinaMd && !/log in to instagram|sign up for instagram/i.test(jinaMd.slice(0, 600))
        ? jinaMd.slice(0, 8000)
        : '';

    const combinedText = [
      validHtml?.title,
      validHtml?.description,
      validJina,
    ]
      .filter(Boolean)
      .join('\n\n');

    if (combinedText) {
      const localDraft = validHtml
        ? { ...validHtml, platform, parsedBy: 'local', rawCaptionFound: true }
        : {
            ...parseRecipeFromText(combinedText, 'Рецепт із Instagram'),
            image: '',
            calories: '',
            difficulty: 'Легко',
            notes: `Instagram: ${cleanUrl}`,
            platform,
            parsedBy: 'local',
            importQuality: 'partial',
            rawCaptionFound: true,
          };

      return await tryGeminiOrFallback({
        sourceText: combinedText,
        fallbackDraft: localDraft,
        fallbackTitle: localDraft.title,
        fallbackImage: localDraft.image,
      });
    }

    return {
      title: lang === 'en' ? 'Instagram Recipe' : 'Рецепт із Instagram',
      category: 'Основні страви',
      description: '',
      image: '',
      cookTime: 30,
      servings: 4,
      calories: '',
      difficulty: 'Легко',
      notes: `Instagram: ${cleanUrl}`,
      ingredients: [{ id: makeId('ing'), name: '', amount: '', unit: 'г' }],
      steps: [{ id: makeId('step'), text: '', timerMinutes: 0 }],
      platform,
      parsedBy: 'local',
      importQuality: 'manual_text_needed',
      rawCaptionFound: false,
    };
  }

  // ==================== КУЛІНАРНИЙ САЙТ ====================
  // Паралельно пробуємо HTML (для Schema.org + og:image) та Jina Reader (чистий Markdown)
  const [html, jinaMd] = await Promise.all([
    fetchTextSmart(cleanUrl, true),
    fetchViaJinaReader(cleanUrl),
  ]);

  const parsedSite = html ? parseHtmlDocument(html, cleanUrl) : null;
  const readableHtml = html ? extractReadableTextFromHtml(html) : '';
  const richContent =
    jinaMd && jinaMd.length > 200 ? jinaMd.slice(0, 14000) : readableHtml;

  if (!parsedSite && !richContent) {
    throw new Error(
      lang === 'en'
        ? 'This site blocked automatic reading. Paste the recipe text in the "From Description" tab below.'
        : 'Сайт обмежив автоматичне зчитування. Скопіюйте текст рецепта у вкладку «З тексту опису» нижче.'
    );
  }

  // Якщо підключено Gemini API — проганяємо контент сторінки через gemini-2.5-flash для максимально точного розбору
  if (hasGemini && richContent) {
    return await tryGeminiOrFallback({
      sourceText: richContent,
      fallbackDraft: parsedSite
        ? { ...parsedSite, platform, parsedBy: 'local', rawCaptionFound: true }
        : null,
      fallbackTitle: parsedSite?.title || '',
      fallbackImage: parsedSite?.image || '',
    });
  }

  if (parsedSite) {
    return {
      ...parsedSite,
      platform,
      parsedBy: 'local',
      rawCaptionFound: true,
    };
  }

  // Фолбек через локальний текстовий парсер на контенті від Jina Reader
  const fallbackFromJina = parseRecipeFromText(richContent, '');
  return {
    ...fallbackFromJina,
    image: '',
    calories: '',
    difficulty: 'Легко',
    notes: `${lang === 'en' ? 'Source' : 'Джерело'}: ${cleanUrl}`,
    platform,
    parsedBy: 'local',
    importQuality:
      fallbackFromJina.ingredients.some((i) => i.name) &&
      fallbackFromJina.steps.some((s) => s.text)
        ? 'full'
        : 'partial',
    rawCaptionFound: true,
  };
}
