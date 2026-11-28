/**
 * config/paths.js
 * Crée les dossiers de données au démarrage. Sans ça, les conversions
 * média écrivent dans ./temp et échouent en ENOENT sur une installation
 * locale (Docker crée ces dossiers dans l'image, mais pas npm start).
 */

import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

export function ensureDirectories(paths) {
  for (const directory of paths) {
    mkdirSync(resolve(process.cwd(), directory), { recursive: true });
  }
}
