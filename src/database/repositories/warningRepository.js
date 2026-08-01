/**
 * database/repositories/warningRepository.js
 * Accès unique à la table `warnings`. Utilisé par les commandes de
 * modération (!warn) pour suivre le comportement d'un membre par groupe.
 */

import { and, eq } from 'drizzle-orm';
import { db } from '../client.js';
import { warnings } from '../schema.js';

/**
 * @param {string} userJid
 * @param {string} groupJid
 * @param {string} [reason]
 * @returns {number} nombre total d'avertissements pour cet utilisateur dans ce groupe
 */
export function addWarning(userJid, groupJid, reason = null) {
  db.insert(warnings).values({ userJid, groupJid, reason, createdAt: new Date() }).run();
  return getWarningCount(userJid, groupJid);
}

/**
 * @param {string} userJid
 * @param {string} groupJid
 */
export function getWarningCount(userJid, groupJid) {
  return db
    .select()
    .from(warnings)
    .where(and(eq(warnings.userJid, userJid), eq(warnings.groupJid, groupJid)))
    .all().length;
}

/**
 * @param {string} userJid
 * @param {string} groupJid
 */
export function clearWarnings(userJid, groupJid) {
  db.delete(warnings).where(and(eq(warnings.userJid, userJid), eq(warnings.groupJid, groupJid))).run();
}
