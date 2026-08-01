/**
 * database/schema.js
 * Schéma unique de la base SQLite, via Drizzle ORM. Toute nouvelle
 * table doit être déclarée ici puis une migration générée avec
 * `npx drizzle-kit generate` — jamais de SQL brut ailleurs dans le projet.
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  jid: text('jid').primaryKey(),
  name: text('name'),
  xp: integer('xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  balance: integer('balance').notNull().default(0),
  lastDailyAt: integer('last_daily_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});

export const groups = sqliteTable('groups', {
  jid: text('jid').primaryKey(),
  name: text('name'),
  antiLink: integer('anti_link', { mode: 'boolean' }).notNull().default(false),
  welcomeEnabled: integer('welcome_enabled', { mode: 'boolean' }).notNull().default(true),
  goodbyeEnabled: integer('goodbye_enabled', { mode: 'boolean' }).notNull().default(true),
  welcomeMessage: text('welcome_message'),
  goodbyeMessage: text('goodbye_message'),
});

export const badges = sqliteTable('badges', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userJid: text('user_jid').notNull(),
  badgeKey: text('badge_key').notNull(),
  awardedAt: integer('awarded_at', { mode: 'timestamp' }),
});

export const warnings = sqliteTable('warnings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userJid: text('user_jid').notNull(),
  groupJid: text('group_jid').notNull(),
  reason: text('reason'),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});
