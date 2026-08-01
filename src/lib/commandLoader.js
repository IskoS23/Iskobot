/**
 * lib/commandLoader.js
 * Parcourt src/commands/** au démarrage et charge dynamiquement
 * chaque fichier de commande. Chaque commande doit exporter un objet
 * par défaut respectant le "contrat" décrit ci-dessous — ça permet
 * d'ajouter une commande simplement en déposant un fichier, sans
 * modifier de registre central à la main.
 *
 * Contrat attendu pour un fichier de commande :
 * export default {
 *   name: 'ping',
 *   aliases: ['p'],
 *   category: 'tools',
 *   description: 'Vérifie que le bot répond',
 *   ownerOnly: false,
 *   adminOnly: false,
 *   groupOnly: false,
 *   async execute(ctx, args) { ... }
 * }
 */

import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createScopedLogger } from '../config/logger.js';

const log = createScopedLogger('lib:commandLoader');
const COMMANDS_DIR = path.resolve(process.cwd(), 'src/commands');

/**
 * @returns {Promise<Map<string, object>>} clé = nom de commande ou alias, valeur = définition de commande
 */
export async function loadCommands() {
  const registry = new Map();
  const categories = await readdir(COMMANDS_DIR, { withFileTypes: true });

  for (const category of categories) {
    if (!category.isDirectory()) continue;

    const categoryPath = path.join(COMMANDS_DIR, category.name);
    const files = (await readdir(categoryPath)).filter((f) => f.endsWith('.js'));

    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      try {
        const module = await import(pathToFileURL(filePath).href);
        const command = module.default;

        if (!command?.name || typeof command.execute !== 'function') {
          log.warn({ filePath }, 'Commande ignorée : contrat invalide (name/execute manquant)');
          continue;
        }

        command.category ??= category.name;
        registry.set(command.name, command);

        for (const alias of command.aliases ?? []) {
          registry.set(alias, command);
        }
      } catch (error) {
        log.error({ error, filePath }, 'Échec du chargement de la commande');
      }
    }
  }

  log.info(`${registry.size} entrées de commandes chargées (alias inclus)`);
  return registry;
}
