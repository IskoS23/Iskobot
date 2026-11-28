/**
 * middlewares/cooldown.js
 * Applique un délai minimum entre deux commandes du même utilisateur,
 * pour éviter d'écraser les APIs externes (téléchargement, recherche...).
 * Note : agit uniquement sur les messages qui ressemblent à une
 * commande, pour ne pas ralentir la conversation normale.
 */

import { settings } from '../config/settings.js';
import { isCommand } from '../lib/messageParser.js';
import { isOwner } from '../lib/permissions.js';

/** @type {Map<string, number>} sender -> timestamp du dernier appel de commande */
const lastCommandAt = new Map();

const SWEEP_INTERVAL_MS = 60_000;
let lastSweepAt = 0;

function sweepExpired(now, cooldownMs) {
  if (now - lastSweepAt < SWEEP_INTERVAL_MS) return;
  lastSweepAt = now;
  for (const [sender, last] of lastCommandAt) {
    if (now - last >= cooldownMs) lastCommandAt.delete(sender);
  }
}

/**
 * @param {object} ctx
 */
export function cooldownMiddleware(ctx) {
  if (!isCommand(ctx.text)) return true;
  if (isOwner(ctx.sender)) return true;

  const now = Date.now();
  const cooldownMs = settings.commandCooldownSeconds * 1000;

  sweepExpired(now, cooldownMs);

  const last = lastCommandAt.get(ctx.sender) ?? 0;
  if (now - last < cooldownMs) return false;

  lastCommandAt.set(ctx.sender, now);
  return true;
}

/** Taille de l'état suivi — utile pour les tests et la supervision. */
export function getCooldownTrackedCount() {
  return lastCommandAt.size;
}
