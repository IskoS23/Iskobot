#!/data/data/com.termux/files/usr/bin/bash
# scripts/install-termux.sh
# Installation automatisée d'Isko♪Bot sur Termux (Android).
# Usage : bash scripts/install-termux.sh

set -e

echo "📦 Isko♪Bot — Installation Termux"
echo "=================================="

echo "→ Mise à jour des paquets Termux..."
pkg update -y && pkg upgrade -y

echo "→ Installation des dépendances système (Node.js, ffmpeg, git, python, yt-dlp)..."
pkg install -y nodejs-lts git ffmpeg python libwebp

echo "→ Installation de yt-dlp via pip..."
pip install -U yt-dlp

echo "→ Autorisation d'accès au stockage (nécessaire pour lire/écrire des fichiers)..."
termux-setup-storage || true

echo "→ Installation des dépendances npm..."
# Certains modules natifs (better-sqlite3, sharp) doivent être compilés sur ARM.
npm install --build-from-source

echo "→ Configuration initiale..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Fichier .env créé à partir de .env.example — pense à le remplir (node scripts/setup.js recommandé)."
fi

echo ""
echo "✅ Installation terminée."
echo "Prochaine étape : node scripts/setup.js  (assistant de configuration)"
echo "Puis : npm start"
