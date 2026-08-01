/**
 * index.js
 * Point d'entrée unique du projet. Ne contient aucune logique métier :
 * initialise le logger, la config, la base de données, puis démarre
 * le client bot. Met aussi en place des filets de sécurité globaux
 * pour qu'une erreur non gérée ne fasse jamais planter le process.
 */

import './src/database/client.js'; // force la connexion DB dès le démarrage (fail-fast si le chemin est invalide)
import { bot } from './src/core/client.js';
import { initCommandRegistry } from './src/handlers/commandHandler.js';
import { createScopedLogger } from './src/config/logger.js';

const log = createScopedLogger('bootstrap');

process.on('unhandledRejection', (reason) => {
  log.error({ reason }, 'Promesse rejetée non gérée — le bot continue de tourner');
});

process.on('uncaughtException', (error) => {
  log.error({ error }, 'Exception non capturée — le bot continue de tourner');
});

async function main() {
  await initCommandRegistry();
  await bot.start();
}

main().catch((error) => {
  log.fatal({ error }, 'Échec critique au démarrage du bot');
  process.exit(1);
});
