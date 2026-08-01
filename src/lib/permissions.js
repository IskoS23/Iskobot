/**
 * lib/permissions.js
 * Fonctions de vérification de permissions, utilisées par le
 * commandHandler et les middlewares. Centralisées ici pour éviter
 * toute logique de permission dupliquée dans les commandes elles-mêmes.
 */

import { settings } from '../config/settings.js';

/**
 * @param {string} jid - ex: "22600000000@s.whatsapp.net"
 */
export function isOwner(jid) {
  const number = jid?.split('@')[0]?.split(':')[0];
  return number === settings.ownerNumber;
}

/**
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {string} groupJid
 * @param {string} participantJid
 */
export async function isGroupAdmin(sock, groupJid, participantJid) {
  const metadata = await sock.groupMetadata(groupJid);
  const participant = metadata.participants.find((p) => p.id === participantJid);
  return participant?.admin === 'admin' || participant?.admin === 'superadmin';
}
