# scripts/install-windows.ps1
# Installation automatisée d'Isko♪Bot sur Windows.
# Usage (PowerShell en administrateur) : .\scripts\install-windows.ps1

Write-Host "📦 Isko♪Bot — Installation Windows" -ForegroundColor Cyan
Write-Host "===================================="

# Vérifie Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "→ Node.js introuvable. Installe Node.js LTS depuis https://nodejs.org avant de continuer." -ForegroundColor Yellow
    Write-Host "  Si tu as winget : winget install OpenJS.NodeJS.LTS"
    exit 1
} else {
    Write-Host "→ Node.js détecté ($(node -v))"
}

# Vérifie ffmpeg
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Host "→ ffmpeg introuvable." -ForegroundColor Yellow
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        Write-Host "→ Installation de ffmpeg via winget..."
        winget install --id Gyan.FFmpeg -e
    } else {
        Write-Host "  Installe ffmpeg manuellement : https://ffmpeg.org/download.html et ajoute-le au PATH."
    }
} else {
    Write-Host "→ ffmpeg détecté"
}

# Vérifie Python (nécessaire pour yt-dlp)
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "→ Python introuvable." -ForegroundColor Yellow
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id Python.Python.3.12 -e
    } else {
        Write-Host "  Installe Python manuellement : https://www.python.org/downloads/"
    }
}

Write-Host "→ Installation de yt-dlp..."
pip install -U yt-dlp

Write-Host "→ Installation des dépendances npm..."
npm install

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "⚠️  Fichier .env créé à partir de .env.example — pense à le remplir (node scripts/setup.js recommandé)." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Installation terminée." -ForegroundColor Green
Write-Host "Prochaine étape : node scripts/setup.js"
Write-Host "Puis : npm start"
