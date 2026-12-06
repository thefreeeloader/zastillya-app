import { pluralize } from './formatters';

export const TRANSLATIONS = {
  uk: {
    appName: 'Книга смаків',
    appSubtitle: 'Книга домашніх рецептів',
    docTitle: 'Книга смаків',

    // Навігація
    navRecipes: 'Рецепти',
    navAdd: 'Додати рецепт',
    navAddShort: 'Додати',
    navFeast: 'Список покупок та Меню',
    navFeastShort: 'Покупки',
    settings: 'Налаштування',
    themeLightTip: 'Увімкнути «Теплий пергамент»',
    themeDarkTip: 'Увімкнути «Вечірня кухня»',

    // Головний екран
    homeBadge: 'Домашня кулінарна книга',
    importByUrl: 'Імпорт за посиланням',
    yourRecipes: 'Ваші рецепти',
    savedInBrowser: 'автоматично зберігається у браузері',
    searchPlaceholder: 'Пошук за назвою або інгредієнтом...',
    favorites: 'Обрані',
    sortNewest: 'Новіші',
    sortFastest: 'Швидші',
    sortTitle: 'За назвою',
    contains: 'Містить',
    nothingFound: 'Нічого не знайдено',
    emptyBookDesc:
      'Ваша книга рецептів поки що порожня. Додайте власну страву або поверніть стартову підбірку.',
    emptyFilterDesc:
      'Спробуйте змінити пошуковий запит або обрати іншу категорію.',
    resetFilters: 'Скинути фільтри',
    restoreDemo: 'Повернути 4 базові рецепти',
    addRecipe: 'Додати рецепт',
    kcal: 'ккал',
    perServing: '/ порція',
    servingsShort: 'порц.',

    // Детальна сторінка
    backToRecipes: 'Назад до рецептів',
    inFavorites: 'В обраному',
    addToFavorites: 'В обране',
    edit: 'Редагувати',
    delete: 'Видалити',
    deleteConfirm: 'Видалити страву?',
    yes: 'Так',
    no: 'Ні',
    cookTimeLabel: 'Час готування',
    caloriesLabel: 'Калорійність',
    difficultyLabel: 'Складність',
    portionCalc: 'Калькулятор порцій',
    cookingMode: 'Режим готування',
    inFeastMenu: 'У святковому меню',
    addToFeastMenu: 'У святкове меню',
    addIngToShopping: 'Додати інгредієнти до списку покупок',
    copy: 'Копіювати',
    shareRecipe: 'Поділитися',
    shareCopiedToast: 'Рецепт скопійовано — можна вставити в месенджер!',
    wakeLockOn: 'Екран не згасає',
    wakeLockOff: 'Екран гасне як зазвичай',
    timerFinishedBanner: (stepNum) => `Таймер завершено · Крок ${stepNum}`,
    timerFinishedSub: 'Час вийшов! Перевірте страву.',
    dismissAlert: 'Зрозуміло',
    activeTimersCount: (n) => `Активних таймерів: ${n}`,
    ingredients: 'Інгредієнти',
    addedCount: (a, b) => `Додано ${a} із ${b}`,
    reset: 'Скинути',
    stepsTitle: 'Покрокове приготування',
    stepsProgress: (a, b) => `Виконано ${a} із ${b} етапів`,
    resetSteps: 'Скинути кроки',
    stepLabel: (n) => `Крок ${n}`,
    stepOf: (a, b) => `Крок ${a} із ${b}`,
    chefsSecret: 'Секрет приготування',

    // Режим готування
    timerTitle: 'Кухонний таймер',
    timerDone: 'Час вийшов! Можна переходити далі',
    start: 'Старт',
    pause: 'Пауза',
    back: 'Назад',
    nextStep: 'Наступний крок',
    finishCooking: 'Готово! Смачного',

    // Форма рецепта
    newRecipeTitle: 'Додати новий рецепт',
    editRecipeTitle: 'Редагувати рецепт',
    formSubtitle:
      'Усі зміни та завантажені фото автоматично зберігаються у браузері',
    cancel: 'Скасувати',
    autoFillTitle: 'Заповнити автоматично за посиланням',
    autoFillSub:
      'Вставте URL із YouTube, TikTok, Instagram чи кулінарного сайту',
    importUrlBtn: 'Імпортувати URL',
    basicInfo: 'Основна інформація',
    fromDevice: 'З пристрою',
    fromUrl: 'Посилання (URL)',
    photoDrop: 'Натисніть або перетягніть фото сюди',
    photoCompressing: 'Стиснення фото...',
    photoHint: 'Автоматично стискається у Base64 (~60–140 КБ) для localStorage',
    photoUrlLabel: 'Посилання на фото (URL)',
    removePhoto: 'Прибрати',
    compressedBadge: (kb) => `Стиснуто (Base64): ~${kb} КБ`,
    photoByUrlBadge: 'Фото за посиланням',
    dishNameLabel: 'Назва страви *',
    dishNamePlaceholder: 'Наприклад: Вареники з вишнями на парі',
    categoryLabel: 'Категорія',
    timeMinLabel: 'Час приготування (хв)',
    baseServingsLabel: 'Базова кількість порцій',
    caloriesOptLabel: 'Калорійність (ккал / порція, необов’язково)',
    showInFestive: 'Показувати у фільтрі «Святковий стіл»',
    shortDescLabel: 'Короткий опис страви',
    shortDescPlaceholder: 'Кілька теплих слів про смак або походження рецепта...',
    ingredientsHint:
      'Вкажіть числову кількість, щоб працював автоматичний перерахунок порцій',
    addIngredient: 'Додати інгредієнт',
    productName: 'Назва продукту',
    quantity: 'Кількість',
    unit: 'Одиниця виміру',
    actions: 'Дії',
    stepsHint:
      'Перетягуйте кроки або користуйтеся стрілками, щоб змінити порядок',
    addStep: 'Додати крок',
    timerMin: 'Таймер (хв):',
    stepPlaceholder: 'Опишіть цей етап приготування...',
    notesTitle: 'Власні нотатки та поради',
    notesSub: 'Сімейні секрети, варіанти подачі або чим можна замінити продукти',
    notesPlaceholder:
      'Наприклад: Якщо сир занадто вологий, відтисніть його через марлю...',
    tagsLabel: 'Теги для зручного пошуку (через кому, необов’язково)',
    saveChanges: 'Зберегти зміни',
    saveRecipe: 'Зберегти рецепт',

    // Імпорт за посиланням
    importModalTitle: 'Імпорт рецепта за посиланням',
    importModalSub: 'YouTube, TikTok, Instagram або будь-який кулінарний сайт',
    tabByUrl: 'За посиланням',
    tabByText: 'З тексту опису',
    culinarySites: 'Кулінарні сайти',
    urlInputLabel: 'Посилання на рецепт або відео',
    fetchRecipeBtn: 'Зчитати рецепт автоматично',
    fetchRecipeAiBtn: 'Розпізнати рецепт через Gemini AI',
    fetchingRecipe: 'Зчитуємо рецепт...',
    statusFetchingPage: 'Отримуємо текст і метадані за посиланням...',
    statusRunningGemini: 'Gemini 2.5 Flash розбирає рецепт у JSON...',
    parseTextBtn: 'Автоматично розкласти у рецепт',
    parseTextAiBtn: 'Розпізнати текст через Gemini AI',
    parseIntoRecipeBtn: 'Розібрати текст у рецепт',
    openFormDraftBtn: 'Відкрити форму з тим, що зчитано',
    textInputLabel: 'Скопійований текст рецепта або опис відео',
    pasteBtn: 'Вставити',
    geminiActiveBadge: 'Gemini 2.5 Flash підключено',
    geminiMissingTitle: 'Додайте безкоштовний Gemini API Key',
    geminiMissingSub:
      'Для розумного розпізнавання будь-яких відео та статей (інгредієнти + кроки) вставте ключ у Налаштуваннях.',
    configureKeyBtn: 'Вказати ключ',

    // Святкове меню та Покупки
    feastPlannerBadge: 'Список покупок та Меню',
    feastTitlePlaceholder: 'Назва події (наприклад: Великдень, День народження)...',
    guests: 'Гостей:',
    scaleForGuests: 'Перерахувати під гостей',
    feastMenu: 'Святкове меню',
    shoppingList: 'Список покупок',
    shoppingSub:
      'Однакові інгредієнти з різних рецептів автоматично підсумовуються',
    clearBought: 'Очистити куплені',
    clearList: 'Очистити список',
    clearListConfirm: 'Очистити весь список покупок і страви з меню?',
    yesClear: 'Так, очистити',
    addedRecipes: 'Додані рецепти:',
    boughtCount: (a, b) => `Куплено ${a} із ${b}`,
    householdPlaceholder: 'Побутові товари (серветки, вода...)',
    qtyPlaceholder: 'К-сть (2 шт.)',
    addBtn: 'Додати',
    shoppingEmptyTitle: 'Список покупок порожній',
    shoppingEmptySub:
      'Додайте страви до святкового меню, натисніть «Додати інгредієнти до списку покупок» у рецепті або запишіть побутові товари вище.',
    recipeProducts: 'Продукти для рецептів',
    householdProducts: 'Побутові та додаткові товари',
    addDish: 'Додати страву',
    chooseDish: 'Оберіть страву з вашої книги',
    close: 'Закрити',
    allDishesAdded: 'Усі ваші рецепти вже додано до цього святкового меню!',
    menuEmptyTitle: 'Меню поки порожнє',
    menuEmptySub:
      'Додайте страви з рецептів, щоб автоматично сформувати список покупок.',
    pickDishes: 'Обрати страви',

    // Налаштування
    settingsTitle: 'Налаштування · Книга смаків',
    settingsSub: 'Мова, тема, Gemini AI-ключ, експорт та імпорт бази (JSON)',
    languageTitle: 'Мова додатка',
    languageSub: 'Оберіть мову інтерфейсу',
    themeTitle: 'Тема оформлення',
    themeSub: '«Теплий пергамент» або темна «Вечірня кухня»',
    themeLight: 'Теплий пергамент',
    themeDark: 'Вечірня кухня',
    geminiSettingsTitle: 'ШІ-імпорт рецептів (Gemini API)',
    geminiSettingsSub:
      'Персональний ключ Google AI Studio для моделі gemini-2.5-flash. Зберігається лише локально у вашому браузері.',
    geminiStatusConnected: 'Підключено · gemini-2.5-flash',
    geminiStatusNotSet: 'Не налаштовано',
    geminiKeyPlaceholder: 'Вставте Gemini API Key (AIza...)',
    geminiSaveKey: 'Зберегти ключ',
    geminiClearKey: 'Видалити',
    geminiEmptyError: 'Вставте Gemini API Key у поле вище перед збереженням.',
    geminiGetKeyLink: 'Отримати безкоштовний ключ у Google AI Studio',
    geminiSavedToast: 'Gemini API Key збережено',
    geminiClearedToast: 'Gemini API Key видалено',
    backupTitle: 'Експорт / Імпорт бази рецептів (JSON)',
    backupSub:
      'Завантажте резервну копію всіх своїх рецептів, святкового меню та списку покупок одним файлом або перенесіть їх на інший пристрій.',
    exportJsonBtn: 'Завантажити резервну копію (JSON)',
    importModeLabel: 'Режим імпорту з файлу',
    importMerge: 'Додати до наявних',
    importReplace: 'Замінити всю базу',
    importJsonBtn: 'Імпортувати рецепти з JSON',
    storageLabel: 'Локальне сховище (localStorage)',
    restoreDemoBtn: 'Відновити 4 стартові рецепти',
    restoreConfirm: 'Повернути початкову базу?',
    done: 'Готово',
    kb: 'КБ',
  },

  en: {
    appName: 'Book of Flavors',
    appSubtitle: 'Home Recipe Book',
    docTitle: 'Book of Flavors',

    // Navigation
    navRecipes: 'Recipes',
    navAdd: 'Add Recipe',
    navAddShort: 'Add',
    navFeast: 'Shopping & Feast',
    navFeastShort: 'Shopping',
    settings: 'Settings',
    themeLightTip: 'Switch to Warm Parchment',
    themeDarkTip: 'Switch to Evening Kitchen',

    // Home
    homeBadge: 'Home Cookbook',
    importByUrl: 'Import from URL',
    yourRecipes: 'Your Recipes',
    savedInBrowser: 'auto-saved in browser',
    searchPlaceholder: 'Search by dish name or ingredient...',
    favorites: 'Favorites',
    sortNewest: 'Newest',
    sortFastest: 'Fastest',
    sortTitle: 'By Name',
    contains: 'Contains',
    nothingFound: 'Nothing found',
    emptyBookDesc:
      'Your recipe book is empty. Add your own dish or restore the starter collection.',
    emptyFilterDesc: 'Try a different search query or select another category.',
    resetFilters: 'Reset filters',
    restoreDemo: 'Restore 4 starter recipes',
    addRecipe: 'Add Recipe',
    kcal: 'kcal',
    perServing: '/ serving',
    servingsShort: 'serv.',

    // Detail page
    backToRecipes: 'Back to recipes',
    inFavorites: 'Favorited',
    addToFavorites: 'Favorite',
    edit: 'Edit',
    delete: 'Delete',
    deleteConfirm: 'Delete dish?',
    yes: 'Yes',
    no: 'No',
    cookTimeLabel: 'Cook time',
    caloriesLabel: 'Calories',
    difficultyLabel: 'Difficulty',
    portionCalc: 'Portion calculator',
    cookingMode: 'Cooking Mode',
    inFeastMenu: 'In Feast Menu',
    addToFeastMenu: 'Add to Feast Menu',
    addIngToShopping: 'Add ingredients to shopping list',
    copy: 'Copy',
    shareRecipe: 'Share',
    shareCopiedToast: 'Recipe copied — ready to paste in messenger!',
    wakeLockOn: 'Keep screen awake',
    wakeLockOff: 'Screen sleep normal',
    timerFinishedBanner: (stepNum) => `Timer finished · Step ${stepNum}`,
    timerFinishedSub: 'Time is up! Check your dish.',
    dismissAlert: 'Got it',
    activeTimersCount: (n) => `Active timers: ${n}`,
    ingredients: 'Ingredients',
    addedCount: (a, b) => `Added ${a} of ${b}`,
    reset: 'Reset',
    stepsTitle: 'Step-by-step instructions',
    stepsProgress: (a, b) => `Completed ${a} of ${b} steps`,
    resetSteps: 'Reset steps',
    stepLabel: (n) => `Step ${n}`,
    stepOf: (a, b) => `Step ${a} of ${b}`,
    chefsSecret: "Chef's Tip",

    // Cooking mode
    timerTitle: 'Kitchen timer',
    timerDone: 'Time is up! Ready for the next step',
    start: 'Start',
    pause: 'Pause',
    back: 'Back',
    nextStep: 'Next step',
    finishCooking: 'Done! Enjoy',

    // Recipe form
    newRecipeTitle: 'Add New Recipe',
    editRecipeTitle: 'Edit Recipe',
    formSubtitle: 'All changes and uploaded photos are auto-saved in localStorage',
    cancel: 'Cancel',
    autoFillTitle: 'Auto-fill from a link',
    autoFillSub: 'Paste a URL from YouTube, TikTok, Instagram, or a recipe site',
    importUrlBtn: 'Import URL',
    basicInfo: 'Basic information',
    fromDevice: 'From device',
    fromUrl: 'Image URL',
    photoDrop: 'Tap or drag a photo here',
    photoCompressing: 'Compressing photo...',
    photoHint: 'Auto-compressed to Base64 (~60–140 KB) for localStorage',
    photoUrlLabel: 'Photo URL',
    removePhoto: 'Remove',
    compressedBadge: (kb) => `Compressed (Base64): ~${kb} KB`,
    photoByUrlBadge: 'Photo from link',
    dishNameLabel: 'Dish name *',
    dishNamePlaceholder: 'e.g. Cherry Dumplings (Varenyky)',
    categoryLabel: 'Category',
    timeMinLabel: 'Cook time (min)',
    baseServingsLabel: 'Base servings',
    caloriesOptLabel: 'Calories (kcal / serving, optional)',
    showInFestive: 'Show in "Festive Table" filter',
    shortDescLabel: 'Short description',
    shortDescPlaceholder: 'A few warm words about the dish...',
    ingredientsHint: 'Enter numeric amounts for automatic portion scaling',
    addIngredient: 'Add ingredient',
    productName: 'Ingredient name',
    quantity: 'Amount',
    unit: 'Unit',
    actions: 'Actions',
    stepsHint: 'Drag steps or use arrows to change the order',
    addStep: 'Add step',
    timerMin: 'Timer (min):',
    stepPlaceholder: 'Describe this cooking step...',
    notesTitle: 'Personal Notes & Tips',
    notesSub: 'Family secrets, serving ideas, or ingredient substitutions',
    notesPlaceholder: 'e.g. Best served warm with sour cream and fresh herbs...',
    tagsLabel: 'Search tags (comma-separated, optional)',
    saveChanges: 'Save changes',
    saveRecipe: 'Save recipe',

    // URL import modal
    importModalTitle: 'Import Recipe from URL',
    importModalSub: 'YouTube, TikTok, Instagram, or any culinary website',
    tabByUrl: 'From Link',
    tabByText: 'From Description',
    culinarySites: 'Recipe websites',
    urlInputLabel: 'Recipe or video URL',
    fetchRecipeBtn: 'Fetch recipe automatically',
    fetchRecipeAiBtn: 'Extract recipe with Gemini AI',
    fetchingRecipe: 'Fetching recipe...',
    statusFetchingPage: 'Fetching page text and metadata...',
    statusRunningGemini: 'Gemini 2.5 Flash is structuring the recipe...',
    parseTextBtn: 'Parse text into recipe',
    parseTextAiBtn: 'Extract text with Gemini AI',
    parseIntoRecipeBtn: 'Parse text into recipe',
    openFormDraftBtn: 'Open form with fetched data',
    textInputLabel: 'Copied recipe text or video caption',
    pasteBtn: 'Paste',
    geminiActiveBadge: 'Gemini 2.5 Flash connected',
    geminiMissingTitle: 'Add a free Gemini API Key',
    geminiMissingSub:
      'For smart AI extraction from any video or recipe site, paste your Google AI Studio key in Settings.',
    configureKeyBtn: 'Set API Key',

    // Feast & shopping
    feastPlannerBadge: 'Shopping List & Feast',
    feastTitlePlaceholder: 'Event title (e.g. Sunday Dinner, Birthday)...',
    guests: 'Guests:',
    scaleForGuests: 'Scale for guests',
    feastMenu: 'Feast Menu',
    shoppingList: 'Shopping List',
    shoppingSub: 'Matching ingredients across recipes are merged automatically',
    clearBought: 'Clear bought',
    clearList: 'Clear list',
    clearListConfirm: 'Clear the entire shopping list and feast menu?',
    yesClear: 'Yes, clear',
    addedRecipes: 'Added recipes:',
    boughtCount: (a, b) => `Bought ${a} of ${b}`,
    householdPlaceholder: 'Household items (napkins, water...)',
    qtyPlaceholder: 'Qty (2 pcs)',
    addBtn: 'Add',
    shoppingEmptyTitle: 'Shopping list is empty',
    shoppingEmptySub:
      'Add dishes to the feast menu, tap "Add ingredients to shopping list" on a recipe, or type household items above.',
    recipeProducts: 'Recipe ingredients',
    householdProducts: 'Household & extra items',
    addDish: 'Add dish',
    chooseDish: 'Pick a dish from your book',
    close: 'Close',
    allDishesAdded: 'All your recipes are already in this feast menu!',
    menuEmptyTitle: 'Menu is empty',
    menuEmptySub:
      'Add recipes to automatically generate a combined shopping list.',
    pickDishes: 'Choose dishes',

    // Settings
    settingsTitle: 'Settings · Book of Flavors',
    settingsSub: 'Language, theme, Gemini AI key, JSON backup export & import',
    languageTitle: 'App Language',
    languageSub: 'Choose interface language',
    themeTitle: 'Appearance',
    themeSub: '"Warm Parchment" light or "Evening Kitchen" dark',
    themeLight: 'Warm Parchment',
    themeDark: 'Evening Kitchen',
    geminiSettingsTitle: 'AI Recipe Import (Gemini API)',
    geminiSettingsSub:
      'Personal Google AI Studio key for gemini-2.5-flash. Stored only locally on your device.',
    geminiStatusConnected: 'Connected · gemini-2.5-flash',
    geminiStatusNotSet: 'Not configured',
    geminiKeyPlaceholder: 'Paste Gemini API Key (AIza...)',
    geminiSaveKey: 'Save key',
    geminiClearKey: 'Delete',
    geminiEmptyError: 'Paste your Gemini API Key in the field above before saving.',
    geminiGetKeyLink: 'Get a free API key in Google AI Studio',
    geminiSavedToast: 'Gemini API Key saved',
    geminiClearedToast: 'Gemini API Key removed',
    backupTitle: 'Export / Import Recipe Database (JSON)',
    backupSub:
      'Download a single backup file of all your recipes, feast menu, and shopping list, or transfer them to another device.',
    exportJsonBtn: 'Download backup (JSON)',
    importModeLabel: 'Import mode',
    importMerge: 'Add to existing',
    importReplace: 'Replace all data',
    importJsonBtn: 'Import recipes from JSON',
    storageLabel: 'Local storage (localStorage)',
    restoreDemoBtn: 'Restore 4 starter recipes',
    restoreConfirm: 'Restore starter recipes?',
    done: 'Done',
    kb: 'KB',
  },
};

const CATEGORY_EN = {
  all: 'All',
  Сніданки: 'Breakfast',
  'Перші страви': 'Soups',
  'Основні страви': 'Main Dishes',
  Салати: 'Salads',
  'Випічка та десерти': 'Baking & Desserts',
  'Святковий стіл': 'Festive Table',
};

const DIFFICULTY_EN = {
  Легко: 'Easy',
  Середньо: 'Medium',
  Складно: 'Hard',
};

const UNIT_EN = {
  г: 'g',
  кг: 'kg',
  мл: 'ml',
  л: 'L',
  'шт.': 'pcs',
  шт: 'pcs',
  'ст. л.': 'tbsp',
  'ч. л.': 'tsp',
  'за смаком': 'to taste',
};

export function t(lang) {
  return TRANSLATIONS[lang === 'en' ? 'en' : 'uk'];
}

export function translateCategory(catId, lang) {
  if (lang === 'en') return CATEGORY_EN[catId] || catId;
  return catId === 'all' ? 'Усі' : catId;
}

export function translateDifficulty(diff, lang) {
  return lang === 'en' ? DIFFICULTY_EN[diff] || diff : diff;
}

export function translateUnit(unit, lang) {
  if (lang !== 'en') return unit;
  return UNIT_EN[(unit || '').trim()] || unit;
}

export function formatCookTimeLocale(minutes, lang) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  if (total === 0) return '—';
  if (lang === 'en') {
    if (total < 60) return `${total} min`;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }
  if (total < 60) return `${total} хв`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m > 0 ? `${h} год ${m} хв` : `${h} год`;
}

export function formatServingsLocale(count, lang) {
  if (lang === 'en') {
    return `${count} ${Number(count) === 1 ? 'serving' : 'servings'}`;
  }
  return `${count} ${pluralize(count, ['порція', 'порції', 'порцій'])}`;
}

export function formatRecipesCountLocale(count, lang) {
  if (lang === 'en') {
    return `${count} ${Number(count) === 1 ? 'recipe' : 'recipes'}`;
  }
  return `${count} ${pluralize(count, ['рецепт', 'рецепти', 'рецептів'])}`;
}
