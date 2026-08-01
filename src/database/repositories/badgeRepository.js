/**
 * database/repositories/badgeRepository.js
 * Accès unique à la table `badges`.
 */

import { eq } from 'drizzle-orm';
import { db } from '../client.js';
import { badges } from '../schema.js';

/**
 * @param {string} userJid
 * @param {string} badgeKey
 * @returns {boolean} true si le badge vient d'être attribué, false s'il était déjà acquis
 */
export function awardBadge(userJid, badgeKey) {
  const already = db
    .select()
    .from(badges)
    .where(eq(badges.userJid, userJid))
    .all()
    .some((b) => b.badgeKey === badgeKey);

  if (already) return false;

  db.insert(badges).values({ userJid, badgeKey, awardedAt: new Date() }).run();
  return true;
}

/**
 * @param {string} userJid
 */
export function getUserBadges(userJid) {
  return db.select().from(badges).where(eq(badges.userJid, userJid)).all();
}
