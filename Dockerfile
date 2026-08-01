# Dockerfile
# Image de production pour Isko♪Bot. Multi-stage : les outils de
# compilation (nécessaires pour les modules natifs better-sqlite3 et
# sharp) restent dans l'étage "builder" et n'alourdissent pas l'image
# finale.

# --- Étage 1 : dépendances ---
FROM node:20-alpine AS builder

# python3/make/g++ : requis par node-gyp pour compiler better-sqlite3
# et sharp si aucun binaire précompilé n'existe pour cette plateforme.
RUN apk add --no-cache python3 make g++

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# --- Étage 2 : image finale ---
FROM node:20-alpine

# ffmpeg : conversions audio/vidéo (tomp3, togif, tovideo)
# python3 + pip : nécessaire à yt-dlp
# libwebp : génération de stickers via sharp
RUN apk add --no-cache ffmpeg python3 py3-pip libwebp && \
    pip install --no-cache-dir --break-system-packages yt-dlp

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY . .

# Dossiers de données qui doivent survivre aux recréations de
# conteneur — voir docker-compose.yml pour les volumes correspondants.
RUN mkdir -p sessions media temp logs database

# Utilisateur non-root par bonne pratique de sécurité conteneur.
RUN addgroup -S isko && adduser -S isko -G isko && \
    chown -R isko:isko /app
USER isko

# Le bot ne sert aucune requête HTTP entrante — pas d'EXPOSE nécessaire.

CMD ["node", "index.js"]
