/**
 * handlers/messageHandler.js
 * Point d'entrée unique pour tout message reçu. Responsabilité :
 * extraire un objet "ctx" normalisé et propre, puis le transmettre
 * au commandHandler. Ne contient aucune logique métier de commande.
 */

import { createScopedLogger } from '../config/logger.js';
import { extractMessageContent, isCommand, parseCommand } from '../lib/messageParser.js';
import { dispatchCommand } from './commandHandler.js';
import { runMiddlewares } from '../middlewares/pipeline.js';
import { addXp } from '../database/repositories/userRepository.js';
import { checkAndAwardLevelBadges } from '../lib/badgeAwarder.js';
import { t } from '../lib/i18n.js';

const log = createScopedLogger('handlers:message');

/**
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 */
export function registerMessageHandler(sock) {
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const rawMessage of messages) {
      try {
        await handleSingleMessage(sock, rawMessage);
      } catch (error) {
        log.error({ error }, 'Erreur lors du traitement d\'un message');
      }
    }
  });
}

/**
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {import('@whiskeysockets/baileys').proto.IWebMessageInfo} rawMessage
 */
async function handleSingleMessage(sock, rawMessage) {
  if (!rawMessage.message || rawMessage.key.fromMe) return;

  const content = extractMessageContent(rawMessage);
  if (!content.text && !content.mediaType) return;

  const ctx = {
    sock,
    raw: rawMessage,
    from: rawMessage.key.remoteJid,
    sender: rawMessage.key.participant ?? rawMessage.key.remoteJid,
    isGroup: rawMessage.key.remoteJid?.endsWith('@g.us') ?? false,
    text: content.text,
    mediaType: content.mediaType,
    quoted: content.quoted,
  };

  // Chaîne de middlewares : permissions, cooldown, anti-spam, anti-lien...
  const allowed = await runMiddlewares(ctx);
  if (!allowed) return;

  // Système XP : chaque message légitime rapporte un peu d'XP (pas de spam possible grâce à l'anti-spam en amont)
  const { user, leveledUp } = addXp(ctx.sender, 5, ctx.raw.pushName);

  if (leveledUp) {
    const newBadges = checkAndAwardLevelBadges(ctx.sender, user.level);
    if (newBadges.length > 0) {
      await sock.sendMessage(ctx.from, {
        text: t('economy.level_up', { level: user.level, badges: newBadges.join(', ') }),
        mentions: [ctx.sender],
      });
    }
  }

  if (isCommand(ctx.text)) {
    const { commandName, args } = parseCommand(ctx.text);
    await dispatchCommand(ctx, commandName, args);
  }
}
