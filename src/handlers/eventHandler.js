/**
 * handlers/eventHandler.js
 * Branche les événements Baileys (hors messages, gérés par
 * messageHandler.js) vers leurs modules dédiés dans events/.
 */

import { handleParticipantsUpdate } from '../events/participants.js';
import { handleCall } from '../events/call.js';

/**
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 */
export function registerEventHandlers(sock) {
  sock.ev.on('group-participants.update', (update) => handleParticipantsUpdate(sock, update));
  sock.ev.on('call', (calls) => handleCall(sock, calls));
}
