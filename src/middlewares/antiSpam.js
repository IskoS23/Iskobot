/**
 * middlewares/antiSpam.js
 * Bloque un utilisateur qui envoie trop de messages en peu de temps
 * (fenêtre glissante en mémoire). N'affecte pas l'owner.
 */

import { settings } from '../config/settings.js';
import { isOwner } from '../lib/permissions.js';

/** @type {Map<string, number[]>} sender -> timestamps des derniers messages */
const activity = new Map();

/**
 * @param {object} ctx
 */
export function antiSpamMiddleware(ctx) {
  if (isOwner(ctx.sender)) return true;

  const { maxMessages, windowSeconds } = settings.moderation.antiSpam;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  const timestamps = (activity.get(ctx.sender) ?? []).filter((t) => now - t < windowMs);
  timestamps.push(now);
  activity.set(ctx.sender, timestamps);

  if (timestamps.length > maxMessages) {
    return false; // silencieux : évite d'ajouter au flood en répondant à chaque message bloqué
  }

  return true;
}
