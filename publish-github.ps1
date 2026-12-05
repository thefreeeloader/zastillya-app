# Скрипт ініціалізації Git-репозиторію, першого коміту та підключення до GitHub
$ErrorActionPreference = "Stop"

$repoUrl = "https://github.com/thefreeeloader/zastillya-app.git"

Write-Host "=== Книга смаків · Підготовка та публікація на GitHub ===" -ForegroundColor Yellow

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Помилка: Git не знайдено у PATH." -ForegroundColor Red
    Write-Host "Встановіть Git для Windows з https://git-scm.com/download/win, перезапустіть термінал і запустіть цей скрипт ще раз." -ForegroundColor Cyan
    exit 1
}

# 1. Ініціалізація репозиторію з гілкою main
if (-not (Test-Path ".git")) {
    git init -b main
} else {
    git branch -M main
}

# 2. Перевірка налаштувань імені та email у Git
$gitName = git config user.name
$gitEmail = git config user.email
if (-not $gitName) {
    $inputName = Read-Host "Введіть ваше ім'я для Git-комітів (напр. thefreeeloader)"
    git config user.name $inputName
}
if (-not $gitEmail) {
    $inputEmail = Read-Host "Введіть ваш email для Git-комітів (прив'язаний до GitHub)"
    git config user.email $inputEmail
}

# 3. Додавання файлів та перший коміт
git add .
git commit -m "Update: Книга смаків — вебдодаток рецептів + Capacitor Android + GitHub Actions"

# 4. Підключення віддаленого репозиторію
$existingOrigin = git remote get-url origin 2>$null
if ($existingOrigin) {
    git remote set-url origin $repoUrl
} else {
    git remote add origin $repoUrl
}

Write-Host "`nВіддалений репозиторій підключено: $repoUrl (гілка main)" -ForegroundColor Green
Write-Host "Завантажуємо код на GitHub (git push -u origin main)..." -ForegroundColor Cyan
git push -u origin main

Write-Host "`nГотово! Перейдіть у вкладку Actions на GitHub, щоб завантажити зібраний APK." -ForegroundColor Yellow
