/**
 * scripts/migrate.js
 * Applique les migrations Drizzle en attente sur la base SQLite.
 * Les migrations étant aussi appliquées au démarrage par database/client.js,
 * ce script reste utile pour vérifier/forcer l'étape en CI ou en déploiement.
 * Usage : npm run migrate
 */

import '../src/database/client.js';

console.log('✅ Migrations appliquées.');
