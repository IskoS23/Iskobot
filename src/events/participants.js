/**
 * events/participants.js
 * Réagit aux ajouts/départs de membres d'un groupe : messages de
 * bienvenue et d'au revoir, configurables par groupe via la DB.
 */

import { getGroupSettings } from '../database/repositories/groupRepository.js';
import { createScopedLogger } from '../config/logger.js';
import { t } from '../lib/i18n.js';

const log = createScopedLogger('events:participants');

/**
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {{ id: string, participants: string[], action: 'add'|'remove'|'promote'|'demote' }} update
 */
export async function handleParticipantsUpdate(sock, update) {
  try {
    const { id: groupJid, participants, action } = update;
    if (action !== 'add' && action !== 'remove') return;

    const config = getGroupSettings(groupJid);
    const metadata = await sock.groupMetadata(groupJid);

    for (const participant of participants) {
      if (action === 'add' && config?.welcomeEnabled !== false) {
        const template = config?.welcomeMessage || t('events.welcome.default');
        await sendTemplated(sock, groupJid, participant, template, metadata.subject);
      }

      if (action === 'remove' && config?.goodbyeEnabled !== false) {
        const template = config?.goodbyeMessage || t('events.goodbye.default');
        await sendTemplated(sock, groupJid, participant, template, metadata.subject);
      }
    }
  } catch (error) {
    log.error({ error }, 'Erreur lors du traitement d\'un changement de participants');
  }
}

async function sendTemplated(sock, groupJid, participantJid, template, groupName) {
  const text = template
    .replace('@user', `@${participantJid.split('@')[0]}`)
    .replace('{group}', groupName);

  await sock.sendMessage(groupJid, { text, mentions: [participantJid] });
}
