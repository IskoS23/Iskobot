# Documentation des services (API internes et externes)

Cette page documente les **contrats des services** dans `src/services/` — utile si tu veux ajouter un nouveau provider, remplacer un service existant, ou juste comprendre où vont les appels réseau du bot.

## Vue d'ensemble des dépendances externes

| Service | Fournisseur par défaut | Clé requise | Fichier |
|---|---|---|---|
| IA conversationnelle | Groq (ou OpenAI/Gemini) | `GROQ_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY` | `services/ai/` |
| Téléchargement vidéo | `yt-dlp` (binaire système) | Aucune | `services/downloader/ytdlp.js` |
| Recherche web | DuckDuckGo (scraping HTML) | Aucune | `services/search/webSearch.js` |
| Stickers / conversion image | `sharp` (local, pas de réseau) | Aucune | `services/media/sticker.js` |
| Conversion audio/vidéo | `ffmpeg` (binaire système) | Aucune | `services/media/converter.js` |
| OCR | `tesseract.js` (local, WASM) | Aucune | `services/media/ocr.js` |

Seul le bloc IA appelle une vraie API externe payante/à clé. Tout le reste fonctionne sans clé, à condition d'avoir les binaires système installés (`yt-dlp`, `ffmpeg` — voir `scripts/install-*`).

---

## `services/ai/` — IA conversationnelle multi-provider

### Contrat

```js
import { askAi } from './services/ai/index.js';

const answer = await askAi('Ta question', { provider: 'groq' }); // provider optionnel
```

`askAi(prompt, options)` retourne toujours une `Promise<string>`. Elle sélectionne automatiquement le premier provider actif (dans l'ordre `groq` → `openai` → `gemini`) selon les clés présentes dans `.env`, sauf si `options.provider` force un choix précis.

### Ajouter un nouveau provider

1. Crée `services/ai/monprovider.js` exportant une fonction `async function askMonProvider(prompt) -> string`.
2. Ajoute la clé correspondante dans `config/env.js` (`MONPROVIDER_API_KEY: str({ default: '' })`) et dans `enabledAiProviders`.
3. Enregistre-le dans la map `providers` de `services/ai/index.js`.

### Providers actuels

| Provider | Endpoint | Modèle par défaut |
|---|---|---|
| Groq | `api.groq.com/openai/v1/chat/completions` | `llama-3.3-70b-versatile` |
| OpenAI | `api.openai.com/v1/chat/completions` | `gpt-4o-mini` |
| Gemini | `generativelanguage.googleapis.com/v1beta/...` | `gemini-1.5-flash` |

---

## `services/downloader/ytdlp.js` — téléchargement unifié

```js
import { downloadMedia, downloadAudio } from './services/downloader/ytdlp.js';

const videoPath = await downloadMedia('https://...');       // vidéo (mp4 généralement)
const audioPath = await downloadAudio('https://...');        // audio only (mp3)
```

Les deux fonctions retournent le **chemin du fichier téléchargé** dans `temp/` — à toi de le lire puis de le supprimer (`unlink`) après envoi, comme le font les commandes `download.js`/`playmp3.js`.

Un seul wrapper pour YouTube/TikTok/Instagram/Facebook plutôt que 4 libs séparées : `yt-dlp` gère nativement l'extraction pour toutes ces plateformes, donc un seul point de maintenance si une plateforme change son comportement (`yt-dlp` se met à jour très fréquemment en amont — pense à faire `pip install -U yt-dlp` régulièrement).

---

## `services/search/webSearch.js` — recherche web

```js
import { searchWeb } from './services/search/webSearch.js';

const results = await searchWeb('requête', 5);
// [{ title, url, snippet }, ...]
```

Utilise l'endpoint HTML public de DuckDuckGo (`html.duckduckgo.com/html/?q=...`), sans clé API. **Pourquoi pas l'API Google officielle ?** Google Custom Search JSON API a un quota gratuit très bas (100 requêtes/jour) et nécessite une clé + un moteur de recherche personnalisé configuré — peu adapté à un bot public à fort volume. Si tu veux basculer :

1. Crée `services/search/google.js` avec une fonction `searchGoogle(query, limit)` suivant le même contrat de retour (`{ title, url, snippet }[]`).
2. Ajoute `GOOGLE_CSE_API_KEY` et `GOOGLE_CSE_ID` dans `config/env.js`.
3. Change l'import dans `commands/tools/search.js`.

---

## `services/media/` — sticker, conversion, OCR

### `sticker.js`

```js
import { imageToSticker } from './services/media/sticker.js';
const webpBuffer = await imageToSticker(imageBuffer); // 512x512 WebP
```

### `converter.js`

```js
import { convertToMp3, convertToGif, convertWebpToMp4 } from './services/media/converter.js';
```

Toutes les fonctions écrivent dans `temp/` et retournent un **chemin de fichier** (pas un buffer directement) — `ffmpeg` fonctionne par fichiers, pas par streams en mémoire dans cette implémentation. Nettoie toujours le fichier temporaire après usage (`finally { await unlink(path) }`).

### `ocr.js`

```js
import { extractText } from './services/media/ocr.js';
const text = await extractText(imageBuffer, 'fra+eng'); // langue optionnelle
```

`tesseract.js` télécharge ses modèles de langue (`.traineddata`) à la demande lors du premier appel — prévoir une connexion internet au premier `!ocr`, ensuite les modèles sont mis en cache localement.

---

## Base de données — `database/repositories/*`

Ce ne sont pas des API externes mais suivent le même principe de contrat stable : chaque repository expose des fonctions synchrones (grâce à `better-sqlite3`, qui est synchrone par design) et **aucune requête SQL ne doit exister en dehors de `database/repositories/`**. Voir `src/database/schema.js` pour la structure des tables.

| Repository | Rôle |
|---|---|
| `userRepository.js` | XP, niveau, solde, daily reward, classement |
| `groupRepository.js` | Configuration par groupe (anti-lien, bienvenue/au revoir) |
| `badgeRepository.js` | Attribution/consultation des badges |
| `warningRepository.js` | Avertissements de modération par groupe |
