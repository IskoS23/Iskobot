/**
 * config/env.js
 * Charge et valide les variables d'environnement au démarrage.
 * Le processus s'arrête immédiatement (fail-fast) si une variable
 * obligatoire est manquante ou invalide — évite les bugs silencieux
 * plus tard dans l'exécution du bot.
 */

import 'dotenv/config';
import { cleanEnv, str, num, bool, makeValidator } from 'envalid';

const phoneNumber = makeValidator((value) => {
  if (!/^\d{8,15}$/.test(value)) {
    throw new Error('Le numéro doit contenir uniquement des chiffres (format international, sans +)');
  }
  return value;
});

// Numéro du bot : facultatif (utile uniquement pour le pairing).
const optionalPhoneNumber = makeValidator((value) => {
  if (value === '') return value;
  return phoneNumber(value);
});

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ['development', 'production', 'test'], default: 'production' }),
  BOT_NAME: str({ default: 'Isko♪bot' }),
  PREFIX: str({ default: '!' }),
  DEFAULT_LANG: str({ choices: ['fr', 'en'], default: 'fr' }),

  OWNER_NUMBER: phoneNumber(),
  BOT_NUMBER: optionalPhoneNumber({ default: '' }),
  AUTH_METHOD: str({ choices: ['qr', 'pairing'], default: 'qr' }),

  DATABASE_PATH: str({ default: './database/isko-bot.sqlite' }),

  LOG_LEVEL: str({ choices: ['fatal', 'error', 'warn', 'info', 'debug', 'trace'], default: 'info' }),

  ANTISPAM_MAX_MESSAGES: num({ default: 6 }),
  ANTISPAM_WINDOW_SECONDS: num({ default: 10 }),
  ANTILINK_ENABLED: bool({ default: true }),

  COMMAND_COOLDOWN_SECONDS: num({ default: 3 }),
  MAX_MEDIA_SIZE_MB: num({ default: 50 }),
});
