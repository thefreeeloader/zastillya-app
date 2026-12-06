export const CATEGORIES = [
  { id: 'all', label: 'Усі' },
  { id: 'Сніданки', label: 'Сніданки' },
  { id: 'Перші страви', label: 'Перші страви' },
  { id: 'Основні страви', label: 'Основні страви' },
  { id: 'Салати', label: 'Салати' },
  { id: 'Випічка та десерти', label: 'Випічка та десерти' },
  { id: 'Святковий стіл', label: 'Святковий стіл' },
];

export const DIFFICULTIES = ['Легко', 'Середньо', 'Складно'];

export const UNITS = [
  'г',
  'кг',
  'мл',
  'л',
  'шт.',
  'ст. л.',
  'ч. л.',
  'за смаком',
];

export const CATEGORY_THEMES = {
  all: {
    gradient: 'from-[#D97706] via-[#B45309] to-[#78350F]',
    badgeBg: 'craft-sticker-all bg-[#FEF3C7] text-[#92400E] border-[#F5D08A]',
    dot: 'bg-[#D97706]',
  },
  Сніданки: {
    gradient: 'from-[#E5A94E] via-[#CA832C] to-[#8C5318]',
    badgeBg: 'craft-sticker-breakfast bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
    dot: 'bg-[#D97706]',
  },
  'Перші страви': {
    gradient: 'from-[#C2410C] via-[#9A3412] to-[#7C2D12]',
    badgeBg: 'craft-sticker-soup bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
    dot: 'bg-[#B91C1C]',
  },
  'Основні страви': {
    gradient: 'from-[#D97706] via-[#C2410C] to-[#7C2D12]',
    badgeBg: 'craft-sticker-main bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]',
    dot: 'bg-[#C2410C]',
  },
  Салати: {
    gradient: 'from-[#5C916C] via-[#4A7C59] to-[#2F533A]',
    badgeBg: 'craft-sticker-salad bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
    dot: 'bg-[#16A34A]',
  },
  'Випічка та десерти': {
    gradient: 'from-[#BE5A72] via-[#9D174D] to-[#5E1431]',
    badgeBg: 'craft-sticker-dessert bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]',
    dot: 'bg-[#DB2777]',
  },
  'Святковий стіл': {
    gradient: 'from-[#9A5B9A] via-[#6D28D9] to-[#4C1D95]',
    badgeBg: 'craft-sticker-festive bg-[#EDE9FE] text-[#5B21B6] border-[#C4B5FD]',
    dot: 'bg-[#7C3AED]',
  },
};

export const INITIAL_RECIPES = [
  {
    id: 'recipe-borshch',
    title: 'Український червоний борщ',
    category: 'Перші страви',
    description:
      'Наваристий, яскраво-рубіновий домашній борщ на свинячих реберцях із запеченим буряком, ароматною засмажкою та свіжою зеленню.',
    image:
      'https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?auto=format&fit=crop&w=1000&q=80',
    cookTime: 95,
    servings: 6,
    calories: 290,
    difficulty: 'Середньо',
    isFavorite: true,
    isFestive: false,
    tags: ['традиційне', 'обід', 'сімейне'],
    notes:
      'Щоб борщ зберіг насичений рубіновий колір, додайте 1 ст. л. яблучного оцту або лимонного соку під час тушкування буряка. Найсмачніший наступного дня!',
    ingredients: [
      { id: 'b-1', name: 'Свинячі реберця', amount: '600', unit: 'г' },
      { id: 'b-2', name: 'Буряк середній', amount: '2', unit: 'шт.' },
      { id: 'b-3', name: 'Картопля', amount: '4', unit: 'шт.' },
      { id: 'b-4', name: 'Капуста білокачанна', amount: '300', unit: 'г' },
      { id: 'b-5', name: 'Морква', amount: '1', unit: 'шт.' },
      { id: 'b-6', name: 'Цибуля ріпчаста', amount: '1', unit: 'шт.' },
      { id: 'b-7', name: 'Томатна паста', amount: '2', unit: 'ст. л.' },
      { id: 'b-8', name: 'Часник (зубчики)', amount: '3', unit: 'шт.' },
      { id: 'b-9', name: 'Олія соняшникова', amount: '2', unit: 'ст. л.' },
      { id: 'b-10', name: 'Оцет яблучний', amount: '1', unit: 'ст. л.' },
      { id: 'b-11', name: 'Сметана та кріп для подачі', amount: '', unit: 'за смаком' },
      { id: 'b-12', name: 'Сіль, перець, лавровий лист', amount: '', unit: 'за смаком' },
    ],
    steps: [
      {
        id: 'bs-1',
        text: 'Залийте реберця 2,5 л холодної води, доведіть до кипіння, зніміть піну та варіть на малому вогні 45 хвилин до м’якості м’яса.',
        timerMinutes: 45,
      },
      {
        id: 'bs-2',
        text: 'Наріжте картоплю кубиками, нашаткуйте капусту. Натріть буряк та моркву на грубій тертці, дрібно наріжте цибулю.',
        timerMinutes: 0,
      },
      {
        id: 'bs-3',
        text: 'На розігрітій олії обсмажте цибулю та моркву 5 хвилин, додайте буряк, томатну пасту, яблучний оцет і тушкуйте під кришкою ще 12 хвилин.',
        timerMinutes: 12,
      },
      {
        id: 'bs-4',
        text: 'Додайте картоплю в киплячий бульйон і варіть 10 хвилин. Потім покладіть капусту та бурякову засмажку.',
        timerMinutes: 10,
      },
      {
        id: 'bs-5',
        text: 'Варіть борщ на слабкому вогні ще 15 хвилин. Наприкінці додайте розтертий часник, лавровий лист, сіль і перець. Дайте настоятися 15 хвилин під кришкою.',
        timerMinutes: 15,
      },
    ],
    createdAt: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 'recipe-syrnyky',
    title: 'Сирники з ваніллю та родзинками',
    category: 'Сніданки',
    description:
      'Ніжні, пухкі домашні сирники із золотистою скоринкою, легкою ванільною ноткою та солодкими родзинками — ідеальний ранок вихідного дня.',
    image:
      'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1000&q=80',
    cookTime: 25,
    servings: 3,
    calories: 340,
    difficulty: 'Легко',
    isFavorite: true,
    isFestive: false,
    tags: ['сніданок', 'швидко', 'дітям'],
    notes:
      'Головний секрет ідеальних сирників — сухий кисломолочний сир (жирністю 9%). Якщо сир вологий, відтисніть його через марлю, інакше знадобиться забагато борошна.',
    ingredients: [
      { id: 's-1', name: 'Кисломолочний сир 9%', amount: '450', unit: 'г' },
      { id: 's-2', name: 'Яйце куряче (жовток)', amount: '1', unit: 'шт.' },
      { id: 's-3', name: 'Цукор', amount: '3', unit: 'ст. л.' },
      { id: 's-4', name: 'Ванільний цукор', amount: '1', unit: 'ч. л.' },
      { id: 's-5', name: 'Борошно пшеничне (+ для панірування)', amount: '3', unit: 'ст. л.' },
      { id: 's-6', name: 'Родзинки світлі', amount: '50', unit: 'г' },
      { id: 's-7', name: 'Сіль', amount: '', unit: 'за смаком' },
      { id: 's-8', name: 'Олія або масло гхі для смаження', amount: '2', unit: 'ст. л.' },
    ],
    steps: [
      {
        id: 'ss-1',
        text: 'Залийте родзинки гарячою водою на 5 хвилин, потім злийте воду та обсушіть паперовим рушником.',
        timerMinutes: 5,
      },
      {
        id: 'ss-2',
        text: 'Розітріть сир виделкою або перетріть через сито. Додайте жовток, цукор, ванільний цукор, дрібку солі та ретельно перемішайте.',
        timerMinutes: 0,
      },
      {
        id: 'ss-3',
        text: 'Всипте борошно та родзинки, замісіть ніжну однорідну масу. Сформуйте рівні шайбочки за допомогою ножа або склянки, обвалявши в борошні.',
        timerMinutes: 0,
      },
      {
        id: 'ss-4',
        text: 'Смажте на середньо-малому вогні по 3–4 хвилини з кожного боку до рум’яної скоринки. Подавайте теплими зі сметаною, медом або ягодами.',
        timerMinutes: 7,
      },
    ],
    createdAt: '2026-11-12T08:30:00.000Z',
  },
  {
    id: 'recipe-olivier',
    title: 'Святковий салат «Олів’є»',
    category: 'Салати',
    description:
      'Класичний улюблений салат українського застілля з запеченими овочами, ніжною курячою грудкою, хрусткими маринованими огірками та зеленим горошком.',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=80',
    cookTime: 50,
    servings: 6,
    calories: 315,
    difficulty: 'Легко',
    isFavorite: false,
    isFestive: true,
    tags: ['святкове', 'салат', 'класика'],
    notes:
      'Замість варіння спробуйте запекти картоплю та моркву у фользі при 190°C — овочі не вбирають зайву воду, а смак салату стає значно яскравішим.',
    ingredients: [
      { id: 'o-1', name: 'Куряче філе відварене або запечене', amount: '350', unit: 'г' },
      { id: 'o-2', name: 'Картопля', amount: '4', unit: 'шт.' },
      { id: 'o-3', name: 'Морква', amount: '2', unit: 'шт.' },
      { id: 'o-4', name: 'Яйця курячі', amount: '4', unit: 'шт.' },
      { id: 'o-5', name: 'Огірки мариновані або квашені', amount: '4', unit: 'шт.' },
      { id: 'o-6', name: 'Зелений горошок консервований', amount: '200', unit: 'г' },
      { id: 'o-7', name: 'Цибуля зелена', amount: '40', unit: 'г' },
      { id: 'o-8', name: 'Майонез домашній або сметана з гірчицею', amount: '150', unit: 'г' },
      { id: 'o-9', name: 'Сіль та свіжомелений перець', amount: '', unit: 'за смаком' },
    ],
    steps: [
      {
        id: 'os-1',
        text: 'Відваріть або запечіть картоплю та моркву в шкірці до готовності (близько 30 хвилин). Повністю охолодіть перед нарізанням.',
        timerMinutes: 30,
      },
      {
        id: 'os-2',
        text: 'Зваріть яйця круто (10 хвилин після закипання), охолодіть у крижаній воді та очистіть.',
        timerMinutes: 10,
      },
      {
        id: 'os-3',
        text: 'Наріжте картоплю, моркву, яйця, куряче філе та огірки дрібними однаковими кубиками (розміром приблизно як горошина).',
        timerMinutes: 0,
      },
      {
        id: 'os-4',
        text: 'Додайте зелений горошок без рідини та дрібно нарізану зелену цибулю. Заправте перед подачею, посоліть і поперчіть за смаком.',
        timerMinutes: 0,
      },
    ],
    createdAt: '2026-11-15T14:20:00.000Z',
  },
  {
    id: 'recipe-medivnyk',
    title: 'Медівник зі сметанним кремом',
    category: 'Випічка та десерти',
    description:
      'Запашний багатошаровий торт із тоненьких медових коржів, які тануть у роті завдяки ніжному крему з густої домашньої сметани та вершків.',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80',
    cookTime: 85,
    servings: 8,
    calories: 420,
    difficulty: 'Складно',
    isFavorite: true,
    isFestive: true,
    tags: ['святкове', 'торт', 'випічка'],
    notes:
      'Торт потребує щонайменше 6–8 годин у холодильнику, щоб коржі повністю просочилися кремом. Для легкої кислинки можна додати шар чорносливу або вишні.',
    ingredients: [
      { id: 'm-1', name: 'Мед натуральний (гречаний або квітковий)', amount: '120', unit: 'г' },
      { id: 'm-2', name: 'Масло вершкове 82%', amount: '100', unit: 'г' },
      { id: 'm-3', name: 'Цукор (у тісто)', amount: '150', unit: 'г' },
      { id: 'm-4', name: 'Яйця курячі', amount: '2', unit: 'шт.' },
      { id: 'm-5', name: 'Сода харчова', amount: '1.5', unit: 'ч. л.' },
      { id: 'm-6', name: 'Борошно пшеничне', amount: '420', unit: 'г' },
      { id: 'm-7', name: 'Сметана 25–30% для крему', amount: '600', unit: 'г' },
      { id: 'm-8', name: 'Цукрова пудра (у крем)', amount: '130', unit: 'г' },
      { id: 'm-9', name: 'Ванільний екстракт або цукор', amount: '1', unit: 'ч. л.' },
    ],
    steps: [
      {
        id: 'ms-1',
        text: 'У сотейнику на середньому вогні розтопіть вершкове масло з медом і цукром до повного розчинення. Зніміть з вогню та вмішайте соду — маса активно спіниться і стане карамельного відтінку.',
        timerMinutes: 5,
      },
      {
        id: 'ms-2',
        text: 'Трохи охолодіть суміш (до теплого стану), швидко вмішайте яйця, а потім поступово всипте просіяне борошно. Замісіть м’яке еластичне тісто й поділіть на 8 рівних кульок.',
        timerMinutes: 0,
      },
      {
        id: 'ms-3',
        text: 'Розкачайте кожну кульку тонко прямо на пергаменті, виріжте коло діаметром 20–22 см (обрізки збережіть для крихти) та випікайте при 180°C по 4–5 хвилин до золотистості.',
        timerMinutes: 5,
      },
      {
        id: 'ms-4',
        text: 'Збийте охолоджену густу сметану з цукровою пудрою та ваніллю протягом 3–4 хвилин до пишності.',
        timerMinutes: 4,
      },
      {
        id: 'ms-5',
        text: 'Щедро перемастіть коржі кремом, обсипте верх і боки подрібненою медовою крихтою з обрізків. Поставте торт у холодильник на ніч для просочення.',
        timerMinutes: 0,
      },
    ],
    createdAt: '2026-11-18T16:45:00.000Z',
  },
];

export const INITIAL_FEAST_MENU = {
  title: 'Недільне сімейне застілля',
  date: '',
  guests: 6,
  items: [
    { recipeId: 'recipe-borshch', servings: 6 },
    { recipeId: 'recipe-olivier', servings: 6 },
    { recipeId: 'recipe-medivnyk', servings: 8 },
  ],
};

/**
 * Допоміжна функція для міграції раніше збережених у localStorage рецептів
 */
export function normalizeSavedRecipes(savedRecipes) {
  if (!Array.isArray(savedRecipes)) return INITIAL_RECIPES;
  const defaultsById = new Map(INITIAL_RECIPES.map((r) => [r.id, r]));

  return savedRecipes.map((recipe) => {
    let category = recipe.category;
    if (category === 'Десерти' || category === 'Випічка') {
      category = 'Випічка та десерти';
    }
    const base = defaultsById.get(recipe.id);
    const normalizedIngredients = (recipe.ingredients || []).map((ing) => ({
      ...ing,
      unit: ing.unit === 'шт' ? 'шт.' : ing.unit,
    }));

    return {
      ...recipe,
      category,
      ingredients: normalizedIngredients,
      calories:
        recipe.calories !== undefined
          ? recipe.calories
          : base?.calories ?? '',
      isFestive:
        recipe.isFestive !== undefined
          ? recipe.isFestive
          : base?.isFestive ?? (recipe.tags || []).includes('святкове'),
    };
  });
}
