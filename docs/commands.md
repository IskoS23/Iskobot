# Documentation des commandes

Cette page est complémentaire au `!menu` du bot (qui liste toujours les commandes réellement chargées). Génère cette liste à jour toi-même si tu ajoutes des commandes : chaque commande est un fichier dans `src/commands/<catégorie>/`.

**Légende** : 🔒 Owner = réservé au propriétaire du bot · 🛡️ Admin = réservé aux admins du groupe · 👥 Groupe = fonctionne uniquement en groupe


## Outils

### `!menu`
Alias : `!help`, `!aide`

Affiche la liste des commandes disponibles

**Exemple :**
```
!menu
```

### `!ping`
Alias : `!p`

Vérifie que le bot répond et affiche la latence

**Exemple :**
```
!ping
```

### `!search`
Alias : `!google`, `!recherche`

Recherche sur le web : !search <requête>

**Exemple :**
```
!search meilleurs restaurants Ouagadougou
```

> Utilise DuckDuckGo (pas de clé API requise). Voir docs/api.md pour basculer vers Google Custom Search.


## IA conversationnelle

### `!ask`
Alias : `!ia`, `!ai`

Pose une question à l'IA conversationnelle

**Exemple :**
```
!ask explique-moi la photosynthèse
```

> Nécessite au moins une clé API IA dans `.env` (GROQ_API_KEY, OPENAI_API_KEY ou GEMINI_API_KEY).


## Téléchargement

### `!download`
Alias : `!dl`, `!yt`, `!tiktok`, `!ig`, `!fb`

Télécharge une vidéo YouTube, TikTok, Instagram ou Facebook

**Exemple :**
```
!download https://youtube.com/watch?v=xxxx
```

> Fonctionne aussi via les alias `!yt`, `!tiktok`, `!ig`, `!fb`, `!dl` — même commande sous-jacente. Nécessite `yt-dlp` installé sur le système.

### `!playmp3`
Alias : `!play`, `!mp3`

Télécharge uniquement l'audio (MP3) d'une vidéo YouTube/TikTok/etc.

**Exemple :**
```
!playmp3 https://youtube.com/watch?v=xxxx
```

> Nécessite `yt-dlp`.


## Média

### `!ocr`
Alias : `!lire`

Extrait le texte d'une image (réponds à une image avec !ocr)

**Exemple :**
```
Réponds à une image avec !ocr
```

> Utilise tesseract.js (français + anglais par défaut, voir services/media/ocr.js pour changer la langue).

### `!sticker`
Alias : `!s`, `!sticker`

Convertit une image (citée ou envoyée avec la commande) en sticker

**Exemple :**
```
Réponds à une image avec !sticker (ou envoie l'image avec !sticker en légende)
```

### `!togif`
Alias : `!gif`

Convertit une vidéo en GIF animé (réponds à une vidéo, 10s max)

**Exemple :**
```
Réponds à une vidéo avec !togif
```

> Limité à 10 secondes. Nécessite `ffmpeg`.

### `!toimage`
Alias : `!toimg`

Convertit un sticker en image (réponds à un sticker)

**Exemple :**
```
Réponds à un sticker avec !toimage
```

### `!tomp3`
Alias : `!audio`

Extrait l'audio d'une vidéo (réponds à une vidéo ou un audio)

**Exemple :**
```
Réponds à une vidéo ou un message audio avec !tomp3
```

> Nécessite `ffmpeg` installé sur le système.

### `!tovideo`
Alias : `!tomp4`

Convertit un sticker animé en vidéo MP4 (réponds à un sticker)

**Exemple :**
```
Réponds à un sticker animé avec !tovideo
```

> Nécessite `ffmpeg`.


## Jeux

### `!8ball`
Alias : `!boule`

Pose une question à la boule magique : !8ball <question>

**Exemple :**
```
!8ball Est-ce que je vais réussir mon examen ?
```

### `!dice`
Alias : `!de`

Lance un dé virtuel (1-6)

**Exemple :**
```
!dice
```

### `!guess`
Alias : `!deviner`

Devine un nombre entre 1 et 100 : !guess start puis !guess <nombre>

**Exemple :**
```
!guess start
!guess 42
```

> L'état de la partie est en mémoire (par discussion) et ne survit pas à un redémarrage du bot.

### `!rps`
Alias : `!pfc`

Pierre-feuille-ciseaux contre le bot : !rps pierre|feuille|ciseaux

**Exemple :**
```
!rps pierre
```


## Économie

### `!badges`
Alias : `!badge`

Affiche tes badges débloqués

**Exemple :**
```
!badges
```

> Les badges de niveau sont attribués automatiquement, voir constants/badges.js pour le catalogue.

### `!daily`
Alias : `!quotidien`

Réclame ta récompense journalière

**Exemple :**
```
!daily
```

> Une seule réclamation toutes les 24h par utilisateur.

### `!give`
Alias : `!donner`

Transfère des pièces à la personne dont tu réponds au message

**Exemple :**
```
Réponds au message du destinataire avec !give 50
```

### `!leaderboard`
Alias : `!classement`, `!top`

Affiche le classement (xp ou balance)

**Exemple :**
```
!leaderboard
!leaderboard balance
```

> Sans argument, classe par XP. `balance` classe par pièces.

### `!profile`
Alias : `!profil`, `!rank`

Affiche ton profil (XP, niveau, solde)

**Exemple :**
```
!profile
```


## Modération (admin)

### `!demote` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!retrograder`

Retire les droits administrateur d'un membre (répondre à son message ou le mentionner)

**Exemple :**
```
Réponds au message du membre avec !demote
```

### `!kick` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!expulser`

Exclut un membre du groupe (répondre à son message ou le mentionner)

**Exemple :**
```
Réponds au message du membre (ou mentionne-le) avec !kick
```

### `!mute` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!verrouiller`

Réserve l'envoi de messages du groupe aux administrateurs

**Exemple :**
```
!mute
```

> Verrouille TOUT le groupe aux admins (WhatsApp ne permet pas de cibler un individu). Pour un individu, utilise !warn ou !kick.

### `!promote` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!promouvoir`

Promeut un membre administrateur (répondre à son message ou le mentionner)

**Exemple :**
```
Réponds au message du membre avec !promote
```

### `!resetwarn` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!clearwarn`

Remet à zéro les avertissements d'un membre dans ce groupe

**Exemple :**
```
Réponds au message du membre avec !resetwarn
```

### `!tagall` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!everyone`

Mentionne tous les membres du groupe

**Exemple :**
```
!tagall Réunion dans 10 minutes !
```

### `!unmute` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!deverrouiller`

Réouvre l'envoi de messages à tous les membres du groupe

**Exemple :**
```
!unmute
```

### `!warn` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!avertir`

Avertit un membre (exclusion automatique au 3ᵉ avertissement)

**Exemple :**
```
Réponds au message avec !warn a spammé le groupe
```

> Exclusion automatique au 3ᵉ avertissement (seuil configurable dans constants/moderation.js).


## Groupe (admin)

### `!antilink` _🛡️ Admin · 👥 Groupe uniquement_

Active ou désactive la suppression automatique des liens : !antilink on|off

**Exemple :**
```
!antilink on
```

> Bascule propre à ce groupe. Le flag global `ANTILINK_ENABLED` dans `.env` doit aussi être `true` (interrupteur général).

### `!groupinfo` _👥 Groupe uniquement_
Alias : `!infogroupe`

Affiche les informations du groupe

**Exemple :**
```
!groupinfo
```

### `!setgoodbye` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!aurevoir`

Définit le message d'au revoir du groupe (utilise @user et {group})

**Exemple :**
```
!setgoodbye @user a quitté {group}, au revoir !
```

### `!setwelcome` _🛡️ Admin · 👥 Groupe uniquement_
Alias : `!bienvenue`

Définit le message de bienvenue du groupe (utilise @user et {group})

**Exemple :**
```
!setwelcome Bienvenue @user dans {group} !
```

> Les jetons `@user` et `{group}` sont remplacés automatiquement.


## Owner (propriétaire du bot)

### `!broadcast` _🔒 Owner_
Alias : `!diffuser`

Diffuse un message à tous les groupes où le bot est présent (owner uniquement)

**Exemple :**
```
!broadcast Le bot sera indisponible ce soir pour maintenance.
```

### `!maintenance` _🔒 Owner_
Alias : `!maint`

Active ou désactive le mode maintenance (owner uniquement)

**Exemple :**
```
!maintenance on
```

> Seul l'owner peut utiliser le bot pendant que le mode est actif.

### `!restart` _🔒 Owner_
Alias : `!redemarrer`

Redémarre le bot (owner uniquement, nécessite pm2 ou équivalent)

**Exemple :**
```
!restart
```

> Nécessite un gestionnaire de process (pm2, systemd...) pour relancer automatiquement, sinon le bot s'arrête simplement.
