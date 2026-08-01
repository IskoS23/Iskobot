/**
 * lib/badgeAwarder.js
 * Vérifie et attribue automatiquement les badges de niveau quand un
 * utilisateur monte de niveau. Séparé du repository pour garder
 * celui-ci focalisé sur l'accès aux données uniquement.
 */

import { BADGE_CATALOG } from '../constants/badges.js';
import { awardBadge } from '../database/repositories/badgeRepository.js';
import { t } from './i18n.js';

/**
 * @param {string} jid
 * @param {number} level
 * @returns {string[]} libellés des badges nouvellement attribués
 */
export function checkAndAwardLevelBadges(jid, level) {
  const newlyAwarded = [];

  for (const badge of BADGE_CATALOG) {
    if (level >= badge.minLevel && awardBadge(jid, badge.key)) {
      newlyAwarded.push(t(`badges.${badge.key}`));
    }
  }

  return newlyAwarded;
}
