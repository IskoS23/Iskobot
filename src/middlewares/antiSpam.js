/**
 * middlewares/antiSpam.js
 * Bloque un utilisateur qui envoie trop de messages en peu de temps
 * (fenêtre glissante en mémoire). N'affecte pas l'owner.
 */

import { settings } from '../config/settings.js';
import { isOwner } from '../lib/permissions.js';

/** @type {Map<string, number[]>} sender -> timestamps des derniers messages */
const activity = new Map();

const SWEEP_INTERVAL_MS = 60_000;
let lastSweepAt = 0;

/**
 * Supprime les entrées des utilisateurs inactifs pour éviter que la Map
 * ne grandisse indéfiniment dans un bot qui voit passer beaucoup de JID.
 */
function sweepInactive(now, windowMs) {
  if (now - lastSweepAt < SWEEP_INTERVAL_MS) return;
  lastSweepAt = now;
  for (const [sender, timestamps] of activity) {
    const last = timestamps[timestamps.length - 1];
    if (last === undefined || now - last >= windowMs) activity.delete(sender);
  }
}

/**
 * @param {object} ctx
 */
export function antiSpamMiddleware(ctx) {
  if (isOwner(ctx.sender)) return true;

  const { maxMessages, windowSeconds } = settings.moderation.antiSpam;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  sweepInactive(now, windowMs);

  const timestamps = (activity.get(ctx.sender) ?? []).filter((t) => now - t < windowMs);
  timestamps.push(now);
  activity.set(ctx.sender, timestamps);

  // Silencieux : évite d'ajouter au flood en répondant à chaque message bloqué
  return timestamps.length <= maxMessages;
}

/** Taille de l'état suivi — utile pour les tests et la supervision. */
export function getAntiSpamTrackedCount() {
  return activity.size;
}
