# Шеф-повар Aleks — Книга домашніх рецептів (Web + Android APK)

Сучасний адаптивний вебдодаток та Android-додаток (Capacitor) українською мовою для запису та збереження кулінарних рецептів, планування святкового меню та автоматичного формування списку покупок.

## Стек технологій
- **React 18** + **Vite**
- **Tailwind CSS** (світла й темна тепла палітра: льон, теракота, оливковий, еспресо)
- **Lucide React** (іконки)
- **Capacitor 6** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/assets`) — назва: `Шеф-повар Aleks`, ID: `com.zastillya.app`, іконка меню телефона: `assets/icon-only.png` (професійний ковпак шеф-кухаря)
- **localStorage** (автоматичне збереження всіх рецептів, фото Base64, обраної теми, святкового меню та списку покупок)

## Як запустити вебверсію

### Варіант 1 — Миттєвий перегляд без встановлення Node.js
Відкрийте файл `zastillia-preview.html` подвійним кліком у будь-якому браузері.

### Варіант 2 — Локальний запуск через Vite
Потрібен встановлений [Node.js (LTS)](https://nodejs.org/):

```bash
npm install
npm run dev
```

## Збірка автономного Android-додатка (APK) через Capacitor

Конфігурація Capacitor уже підготовлена у `capacitor.config.json` (`appId: "com.zastillya.app"`, `appName: "Застілля"`, `webDir: "dist"`).

### Швидкий запуск одним скриптом (Windows PowerShell)
Після встановлення **Node.js** виконайте в корені проєкту:

```powershell
.\setup-android.ps1
```

### Або покроково вручну:
```bash
# 1. Встановити всі пакети (включно з @capacitor/core, @capacitor/cli, @capacitor/android)
npm install

# 2. Зібрати вебдодаток у папку dist/
npm run build

# 3. Додати нативну платформу Android
npx cap add android

# 4. Синхронізувати dist/ із Android-проєктом
npx cap sync android
```

### Як зібрати готовий APK:
- **Через Android Studio** (рекомендовано):
  ```bash
  npm run cap:open
  ```
  У меню Android Studio оберіть **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
- **Через консоль (потрібен встановлений Android SDK + JDK 17+)**:
  ```powershell
  cd android
  .\gradlew.bat assembleDebug
  ```
  Готовий APK з’явиться у `android\app\build\outputs\apk\debug\app-debug.apk`.
