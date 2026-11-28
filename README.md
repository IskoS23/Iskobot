# Isko♪bot

Bot WhatsApp moderne, modulaire et évolutif, basé sur [Baileys](https://github.com/WhiskeySockets/Baileys). Conçu pour être lisible, maintenable et publiable en open source.

**Version 2.1.0**

## ✨ Fonctionnalités

- Gestion de groupes : bienvenue/au revoir configurables, anti-lien, anti-spam, anti-appel
- Commandes admin / owner avec permissions strictes
- Téléchargement YouTube / TikTok / Instagram / Facebook (via `yt-dlp`)
- Création de stickers, conversion média et OCR (sans clé API)
- Recherche web via DuckDuckGo (sans clé API)
- Système XP, niveaux, économie virtuelle, profils et badges
- Architecture à plugins : dépose un fichier dans `src/plugins/` pour ajouter une commande
- Reconnexion automatique, protection anti-crash, logs structurés
- Persistance SQLite avec migrations appliquées automatiquement au démarrage

> L'IA générative (Groq / OpenAI / Gemini) a été retirée dans la v2.1.0 : le bot ne nécessite plus aucune clé API externe.

## 🚀 Installation

### Termux (Android)

```bash
git clone https://github.com/IskoS23/Isko-bot.git
cd isko-bot
bash scripts/install-termux.sh
npm start
```

### Linux (Debian/Ubuntu et dérivés)

```bash
git clone https://github.com/IskoS23/Isko-bot.git
cd isko-bot
bash scripts/install-linux.sh
npm start
```

### Windows

```powershell
git clone https://github.com/IskoS23/Isko-bot.git
cd isko-bot
.\scripts\install-windows.ps1
npm start
```

> `.env` n'est plus obligatoire : `npm start` demande ton numéro. `node scripts/setup.js` reste disponible si tu veux enregistrer les autres réglages dans un fichier local (gitignoré).

### VPS

Identique à Linux. Pour un fonctionnement permanent, utilise `pm2` :

```bash
npm install -g pm2
pm2 start index.js --name isko-bot
pm2 save
pm2 startup
```

**Ou via Docker** (recommandé pour un déploiement reproductible) :

```bash
git clone https://github.com/IskoS23/Isko-bot.git
cd isko-bot
cp .env.example .env   # remplis-le (ou lance node scripts/setup.js hors conteneur avant le build)
docker compose up -d --build
docker compose logs -f   # pour scanner le QR code au premier démarrage
```

Le `Dockerfile` est en multi-étages (les outils de compilation ne finissent pas dans l'image finale) et inclut déjà `ffmpeg` + `yt-dlp`. Les dossiers `sessions/`, `database/`, `temp/` et `logs/` sont montés en volumes dans `docker-compose.yml` pour persister entre les redémarrages du conteneur — supprimer `sessions/` oblige à rescanner un QR code.

### Prérequis communs

- Node.js ≥ 20
- `ffmpeg` (conversion audio/vidéo)
- `yt-dlp` (téléchargements) — installé automatiquement par les scripts ci-dessus
- Un numéro WhatsApp dédié au bot (idéalement une 2ᵉ puce/SIM)

## 🔗 Connexion de ton numéro

### Choix du mode et saisie au lancement (`npm start`)

`npm start` demande d'abord comment tu veux connecter WhatsApp :

```text
Choisis ta connexion :
  1) QR code
  2) Code d'appairage
Ton choix [1/2] (1) :
```

Ensuite, il demande ton numéro personnel (owner). En mode code, il demande aussi le numéro dédié au bot. Tout reste **uniquement en mémoire** : rien n'est écrit dans `.env`, ajouté aux logs ou envoyé à un service externe. Le code d'appairage est affiché directement dans le terminal (`🔑 Code d'appairage : ABCD1234`) : c'est ce code que tu reçois et saisis sur ton téléphone.

- `1` / `qr` : QR code (par défaut).
- `2` / `code` / `pairing` : code d'appairage.
- Si une valeur existe déjà, elle est proposée masquée : appuie sur Entrée pour la garder.

En environnement non interactif (Docker, pm2, CI), la saisie est automatiquement ignorée et les valeurs de `.env` sont utilisées. Tu peux aussi la désactiver explicitement avec `ISKO_NO_PROMPT=1 npm start` ou `npm run start:no-prompt`.

> `node scripts/setup.js` reste utile pour générer les autres réglages, mais n'est plus obligatoire : les numéros peuvent être saisis à chaque lancement. La session Baileys dans `sessions/` contient le JID lié ; ce dossier reste local et est gitignoré.

Deux numéros sont à distinguer :

- `OWNER_NUMBER` : **ton** numéro personnel, celui depuis lequel tu envoies les commandes (`!menu`, `!kick`…).
- `BOT_NUMBER` : le numéro **du bot**, utilisé uniquement pour le code d'appairage. Laisse-le vide en mode QR.

> ⚠️ Utilise de préférence un numéro différent pour le bot et pour toi. Si tu liens le bot à ton propre numéro, tes messages apparaissent comme `fromMe` et le bot les ignore : tu ne pourras donc pas utiliser les commandes owner depuis ce numéro.

### Méthode QR (par défaut, la plus simple)

1. Lance `npm start`, choisis `1` et saisis ton numéro personnel.
2. Un QR code s'affiche dans le terminal.
3. Sur ton téléphone : **WhatsApp → ⋮ → Appareils liés → Lier un appareil → Scanner le code**.

### Méthode code d'appairage (pratique sur Termux / sans scanner)

1. Lance `npm start` et choisis `2`. En mode non interactif, garde `AUTH_METHOD=pairing` dans `.env` à la place.
2. Saisis ton numéro personnel, puis le numéro dédié au bot.
3. Le terminal affiche `🔑 Code d'appairage : ABCD1234`.
4. Sur ton téléphone : **WhatsApp → ⋮ → Appareils liés → Lier avec un numéro → saisis ce code**.

La session est enregistrée dans `sessions/` : aux prochains démarrages, plus besoin de scanner. Pour changer de numéro, supprime `sessions/` puis reconnecte-toi.

## 🗃️ Base de données

SQLite via Drizzle. Le schéma est déclaré dans `src/database/schema.js`. Les migrations générées dans `src/database/migrations/` sont **appliquées automatiquement au démarrage** (idempotent) — aucune table à créer manuellement. La commande `npm run migrate` reste disponible pour un déploiement ou une CI.

Les dossiers `sessions/`, `database/`, `media/`, `temp/` et `logs/` sont créés automatiquement au premier lancement.

## 📜 Commandes principales

| Commande | Catégorie | Description |
|---|---|---|
| `!menu` | tools | Liste toutes les commandes disponibles |
| `!ping` | tools | Vérifie la latence du bot |
| `!download <lien>` | downloader | Télécharge une vidéo YouTube/TikTok/Instagram/Facebook |
| `!playmp3 <lien>` | downloader | Télécharge uniquement l'audio (MP3) |
| `!sticker` | media | Convertit une image en sticker |
| `!toimage` | media | Convertit un sticker en image |
| `!tomp3` | media | Extrait l'audio d'une vidéo/audio |
| `!togif` | media | Convertit une vidéo en GIF animé |
| `!tovideo` | media | Convertit un sticker animé en vidéo MP4 |
| `!ocr` | media | Extrait le texte d'une image |
| `!search <requête>` | tools | Recherche sur le web (DuckDuckGo) |
| `!profile` | economy | Affiche XP, niveau et solde |
| `!daily` | economy | Réclame la récompense journalière |
| `!leaderboard [balance]` | economy | Classement XP ou pièces |
| `!badges` | economy | Liste les badges débloqués |
| `!give <montant>` | economy | Transfère des pièces (en réponse à un message) |
| `!rps <choix>` | games | Pierre-feuille-ciseaux contre le bot |
| `!guess start` / `!guess <n>` | games | Devine le nombre |
| `!8ball <question>` | games | Boule magique |
| `!dice` | games | Lance un dé |
| `!kick` | admin | Exclut un membre (répondre ou mentionner) |
| `!promote` / `!demote` | admin | Gère les droits administrateur d'un membre |
| `!mute` / `!unmute` | admin | Réserve le groupe aux admins / le réouvre |
| `!warn [raison]` | admin | Avertit un membre (exclusion auto au 3ᵉ avertissement) |
| `!resetwarn` | admin | Réinitialise les avertissements d'un membre |
| `!tagall [message]` | admin | Mentionne tous les membres du groupe |
| `!setwelcome <texte>` / `!setgoodbye <texte>` | group | Configure les messages de bienvenue/au revoir |
| `!antilink on/off` | group | Active/désactive l'anti-lien pour ce groupe |
| `!groupinfo` | group | Affiche les informations du groupe |
| `!maintenance on/off` | owner | Active/désactive le mode maintenance |
| `!broadcast <message>` | owner | Diffuse un message à tous les groupes |
| `!restart` | owner | Redémarre le bot (nécessite pm2 ou équivalent) |

La liste complète et à jour est toujours disponible via `!menu` dans le bot. Voir `docs/commands.md` pour les détails et alias.

## 🧩 Plugins

Dépose un fichier `.js` dans `src/plugins/` exportant `{ name, aliases?, description, execute(ctx, args) }`. Les plugins sont chargés au démarrage, visibles dans `!menu`, isolés des erreurs, et ne peuvent pas écraser une commande native. Voir `src/plugins/README.md`.

## 🛠️ Développement

```bash
npm test          # tests Vitest
npm run lint      # ESLint 9 (config/eslint.config.js)
npm run migrate   # applique les migrations Drizzle
npm run dev       # redémarrage automatique sur modification
```

## 📝 Changelog

### 2.1.0

- Retrait complet de l'IA générative (`!ask`, services Groq/OpenAI/Gemini, clés API associées)
- Génération des migrations SQLite et application automatique au démarrage
- Activation réelle du système de plugins (chargement + alias + priorité aux commandes natives)
- Correction du code d'appairage demandé trop tôt, création des dossiers de données, nettoyage des états mémoire anti-spam/cooldown
- Recherche web DuckDuckGo durcie (entités HTML, redirections `uddg`, timeout)
- Ajout de la configuration ESLint 9 et de nouveaux tests
- Séparation du numéro du bot (`BOT_NUMBER`) et du propriétaire (`OWNER_NUMBER`) pour le pairing
- Documentation, nom et version harmonisés

## 📄 Licence

MIT — voir [LICENSE](./LICENSE).
