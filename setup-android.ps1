# Скрипт автоматичного встановлення залежностей, білду та додавання платформи Android (Capacitor)
$ErrorActionPreference = "Stop"

Write-Host "=== Книга смаків · Підготовка Android-проєкту (Capacitor) ===" -ForegroundColor Yellow

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "Помилка: Node.js та npm не знайдено у PATH." -ForegroundColor Red
    Write-Host "Встановіть Node.js LTS з https://nodejs.org/, перезапустіть термінал і запустіть цей скрипт знову." -ForegroundColor Cyan
    exit 1
}

Write-Host "`n1/4. Встановлення залежностей (React, Tailwind, Lucide, Capacitor)..." -ForegroundColor Green
npm install

Write-Host "`n2/4. Збірка вебдодатка (Vite -> dist/)..." -ForegroundColor Green
npm run build

if (-not (Test-Path ".\android")) {
    Write-Host "`n3/5. Додавання платформи Android (com.zastillya.app)..." -ForegroundColor Green
    npx cap add android
} else {
    Write-Host "`n3/5. Папка android/ вже існує — пропускаємо cap add android." -ForegroundColor Cyan
}

Write-Host "`n4/5. Генерація іконок та ресурсів Android із assets/icon.png (@capacitor/assets)..." -ForegroundColor Green
npx capacitor-assets generate --android --iconBackgroundColor '#D95D39'

Write-Host "`n5/5. Синхронізація веб-білду з Android-проєктом (minSdkVersion = 23, Android 6.0+)..." -ForegroundColor Green
npx cap sync android

if (Test-Path ".\android\variables.gradle") {
    $vars = Get-Content ".\android\variables.gradle" -Raw
    $vars = $vars -replace 'minSdkVersion\s*=\s*\d+', 'minSdkVersion = 23'
    Set-Content ".\android\variables.gradle" $vars -NoNewline
    Write-Host "OK: Встановлено minSdkVersion = 23 (Android 6.0+) у android\variables.gradle" -ForegroundColor Green
}

Write-Host "`nГотово! Наступні кроки для отримання APK:" -ForegroundColor Yellow
Write-Host "  • Відкрити в Android Studio:  npm run cap:open" -ForegroundColor White
Write-Host "    (Build -> Build Bundle(s) / APK(s) -> Build APK(s))" -ForegroundColor Gray
Write-Host "  • Або зібрати APK із консолі: cd android; .\gradlew.bat assembleDebug" -ForegroundColor White
Write-Host "    Готовий APK буде у: android\app\build\outputs\apk\debug\app-debug.apk" -ForegroundColor Gray
