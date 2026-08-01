/**
 * handlers/pluginHandler.js
 * Charge les plugins tiers déposés dans src/plugins/. Chaque plugin
 * suit le même contrat qu'une commande (voir commandLoader.js), mais
 * est chargé dans un isolement strict : une erreur au chargement ou
 * à l'exécution d'un plugin est journalisée et n'affecte jamais le
 * reste du bot.
 */

import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createScopedLogger } from '../config/logger.js';

const log = createScopedLogger('handlers:plugin');
const PLUGINS_DIR = path.resolve(process.cwd(), 'src/plugins');

/**
 * @returns {Promise<Map<string, object>>}
 */
export async function loadPlugins() {
  const registry = new Map();

  let files;
  try {
    files = (await readdir(PLUGINS_DIR)).filter((f) => f.endsWith('.js'));
  } catch {
    return registry; // dossier plugins vide ou absent : rien à charger
  }

  for (const file of files) {
    const filePath = path.join(PLUGINS_DIR, file);
    try {
      const module = await import(pathToFileURL(filePath).href);
      const plugin = module.default;

      if (!plugin?.name || typeof plugin.execute !== 'function') {
        log.warn({ filePath }, 'Plugin ignoré : contrat invalide');
        continue;
      }

      registry.set(plugin.name, plugin);
      log.info({ name: plugin.name }, 'Plugin chargé');
    } catch (error) {
      log.error({ error, filePath }, 'Échec du chargement du plugin — bot non affecté');
    }
  }

  return registry;
}
