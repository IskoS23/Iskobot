/**
 * events/call.js
 * Anti-appel : rejette automatiquement tout appel entrant (WhatsApp
 * ne permet pas aux bots de gérer les appels, donc on les coupe pour
 * éviter de bloquer la session).
 */

import { createScopedLogger } from '../config/logger.js';
import { isOwner } from '../lib/permissions.js';

const log = createScopedLogger('events:call');

/**
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {import('@whiskeysockets/baileys').WACallEvent[]} calls
 */
export async function handleCall(sock, calls) {
  for (const call of calls) {
    if (call.status !== 'offer') continue;
    if (isOwner(call.from)) continue; // l'owner peut appeler sans être rejeté

    try {
      await sock.rejectCall(call.id, call.from);
      log.info({ from: call.from }, 'Appel entrant rejeté automatiquement (anti-appel)');
    } catch (error) {
      log.error({ error }, 'Échec du rejet automatique d\'appel');
    }
  }
}
