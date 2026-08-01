/**
 * middlewares/cooldown.js
 * Applique un délai minimum entre deux commandes du même utilisateur,
 * pour éviter d'écraser les APIs externes (IA, téléchargement...).
 * Note : agit uniquement sur les messages qui ressemblent à une
 * commande, pour ne pas ralentir la conversation normale.
 */

import { settings } from '../config/settings.js';
import { isCommand } from '../lib/messageParser.js';
import { isOwner } from '../lib/permissions.js';

/** @type {Map<string, number>} sender -> timestamp du dernier appel de commande */
const lastCommandAt = new Map();

/**
 * @param {object} ctx
 */
export function cooldownMiddleware(ctx) {
  if (!isCommand(ctx.text)) return true;
  if (isOwner(ctx.sender)) return true;

  const now = Date.now();
  const last = lastCommandAt.get(ctx.sender) ?? 0;
  const cooldownMs = settings.commandCooldownSeconds * 1000;

  if (now - last < cooldownMs) return false;

  lastCommandAt.set(ctx.sender, now);
  return true;
}
