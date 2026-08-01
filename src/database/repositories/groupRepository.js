/**
 * database/repositories/groupRepository.js
 * Accès unique à la configuration des groupes (table `groups`).
 */

import { eq } from 'drizzle-orm';
import { db } from '../client.js';
import { groups } from '../schema.js';

/**
 * @param {string} jid
 */
export function getGroupSettings(jid) {
  return db.select().from(groups).where(eq(groups.jid, jid)).get() ?? null;
}

/**
 * @param {string} jid
 * @param {string} [name]
 */
export function getOrCreateGroup(jid, name = null) {
  const existing = getGroupSettings(jid);
  if (existing) return existing;

  db.insert(groups).values({ jid, name }).run();
  return getGroupSettings(jid);
}

/**
 * @param {string} jid
 * @param {Partial<{antiLink: boolean, welcomeEnabled: boolean, goodbyeEnabled: boolean, welcomeMessage: string, goodbyeMessage: string}>} updates
 */
export function updateGroupSettings(jid, updates) {
  getOrCreateGroup(jid);
  db.update(groups).set(updates).where(eq(groups.jid, jid)).run();
  return getGroupSettings(jid);
}
