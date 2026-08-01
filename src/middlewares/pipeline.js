/**
 * middlewares/pipeline.js
 * Exécute une chaîne de middlewares sur chaque message reçu, dans
 * l'ordre. Chaque middleware retourne `true` pour laisser passer le
 * message, ou `false` pour l'arrêter (ex: spam détecté). L'ordre est
 * important : maintenance coupe tout en premier, antiSpam/antiLink
 * avant que le message n'atteigne une commande coûteuse.
 */

import { maintenanceMiddleware } from './maintenance.js';
import { antiSpamMiddleware } from './antiSpam.js';
import { antiLinkMiddleware } from './antiLink.js';
import { cooldownMiddleware } from './cooldown.js';
import { createScopedLogger } from '../config/logger.js';

const log = createScopedLogger('middlewares:pipeline');

const pipeline = [maintenanceMiddleware, antiSpamMiddleware, antiLinkMiddleware, cooldownMiddleware];

/**
 * @param {object} ctx
 * @returns {Promise<boolean>} true si le message peut continuer vers le commandHandler
 */
export async function runMiddlewares(ctx) {
  for (const middleware of pipeline) {
    try {
      const allowed = await middleware(ctx);
      if (!allowed) return false;
    } catch (error) {
      log.error({ error, middleware: middleware.name }, 'Erreur dans un middleware — message laissé passer par sécurité');
    }
  }
  return true;
}
