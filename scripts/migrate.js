/**
 * scripts/migrate.js
 * Applique les migrations Drizzle en attente sur la base SQLite.
 * Usage : npm run migrate
 */

import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from '../src/database/client.js';

console.log('🔄 Application des migrations...');
migrate(db, { migrationsFolder: './src/database/migrations' });
console.log('✅ Migrations appliquées.');
