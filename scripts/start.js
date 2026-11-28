/**
 * scripts/start.js
 * Point d'entrée de `npm start` : demande les numéros WhatsApp avant
 * de charger le bot, puis démarre l'application.
 *
 * L'import de index.js est dynamique et volontairement retardé : les
 * imports statiques sont évalués avant tout le reste en ESM, donc
 * config/env.js validerait OWNER_NUMBER avant la saisie.
 *
 * Les numéros saisis restent dans process.env du process courant :
 * aucune écriture sur le disque, aucun log, aucun envoi externe.
 */

import 'dotenv/config';
import { promptNumbers } from './phonePrompt.js';

try {
  await promptNumbers();
} catch (error) {
  if (error?.name === 'AbortError') {
    process.stdout.write('\nSaisie annulée.\n');
    process.exit(0);
  }
  throw error;
}

await import('../index.js');
