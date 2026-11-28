/**
 * config/settings.js
 * Paramètres de comportement du bot, dérivés de env.js.
 * Séparé de env.js pour distinguer "valeurs brutes validées"
 * (env.js) de "réglages métier utilisés partout dans le code" (ici).
 */

import { env } from './env.js';
import { ensureDirectories } from './paths.js';

export const settings = {
  botName: env.BOT_NAME,
  prefix: env.PREFIX,
  defaultLang: env.DEFAULT_LANG,
  ownerNumber: env.OWNER_NUMBER,
  botNumber: env.BOT_NUMBER,

  authMethod: env.AUTH_METHOD,

  moderation: {
    antiSpam: {
      maxMessages: env.ANTISPAM_MAX_MESSAGES,
      windowSeconds: env.ANTISPAM_WINDOW_SECONDS,
    },
    antiLink: {
      enabled: env.ANTILINK_ENABLED,
    },
  },

  commandCooldownSeconds: env.COMMAND_COOLDOWN_SECONDS,
  maxMediaSizeMb: env.MAX_MEDIA_SIZE_MB,

  paths: {
    sessions: './sessions',
    media: './media',
    temp: './temp',
    logs: './logs',
    assets: './assets',
  },
};

ensureDirectories(Object.values(settings.paths));
