/**
 * database/client.js
 * Instance unique de connexion à la base SQLite (pattern singleton).
 * Tous les repositories importent `db` d'ici — jamais de nouvelle
 * connexion créée ailleurs dans le projet.
 */

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { createScopedLogger } from '../config/logger.js';
import * as schema from './schema.js';

const log = createScopedLogger('database:client');

mkdirSync(dirname(env.DATABASE_PATH), { recursive: true });

const sqlite = new Database(env.DATABASE_PATH);
sqlite.pragma('journal_mode = WAL'); // meilleures performances en écriture concurrente

export const db = drizzle(sqlite, { schema });

// Les migrations sont appliquées à chaque démarrage : une installation neuve
// doit pouvoir créer ses tables sans étape manuelle (idempotent via _journal).
const migrationsFolder = resolve(dirname(fileURLToPath(import.meta.url)), 'migrations');
migrate(db, { migrationsFolder });

log.info({ path: env.DATABASE_PATH }, 'Base de données SQLite connectée et migrée');
