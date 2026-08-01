#!/usr/bin/env bash
# scripts/install-linux.sh
# Installation automatisée d'Isko♪Bot sur Linux (Debian/Ubuntu et dérivés).
# Usage : bash scripts/install-linux.sh

set -e

echo "📦 Isko♪Bot — Installation Linux"
echo "================================="

if ! command -v node >/dev/null 2>&1; then
  echo "→ Installation de Node.js LTS via NodeSource..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
else
  echo "→ Node.js déjà installé ($(node -v))"
fi

echo "→ Installation des dépendances système (ffmpeg, python3, pip, git)..."
sudo apt-get update
sudo apt-get install -y ffmpeg python3 python3-pip git build-essential

echo "→ Installation de yt-dlp..."
sudo pip3 install -U yt-dlp

echo "→ Installation des dépendances npm..."
npm install

echo "→ Configuration initiale..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Fichier .env créé à partir de .env.example — pense à le remplir (node scripts/setup.js recommandé)."
fi

echo ""
echo "✅ Installation terminée."
echo "Prochaine étape : node scripts/setup.js  (assistant de configuration)"
echo "Puis : npm start"
