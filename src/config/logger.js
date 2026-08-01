/**
 * config/logger.js
 * Logger centralisé basé sur pino. Un seul point de vérité pour la
 * journalisation : aucun module ne doit utiliser console.log directement.
 */

import pino from 'pino';
import { env } from './env.js';

const transport =
  env.NODE_ENV === 'development'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:HH:MM:ss',
          ignore: 'pid,hostname',
        },
      }
    : undefined;

export const logger = pino({
  level: env.LOG_LEVEL,
  transport,
  base: undefined, // retire pid/hostname des logs en production
  timestamp: pino.stdTimeFunctions.isoTime,
});

/**
 * Crée un logger "enfant" préfixé par module, pour tracer facilement
 * l'origine d'un log (ex: logger core, logger commande, logger service IA).
 * @param {string} scope
 */
export function createScopedLogger(scope) {
  return logger.child({ scope });
}
