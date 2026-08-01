/**
 * lib/messageParser.js
 * Fonctions pures pour extraire et interpréter le contenu brut
 * d'un message Baileys. Aucune dépendance au socket ni à l'état du bot.
 */

import { settings } from '../config/settings.js';

const MEDIA_TYPES = ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage'];

/**
 * Extrait le texte et le type de média d'un message brut, quelle que
 * soit sa forme (conversation simple, extendedTextMessage, caption média...).
 * @param {import('@whiskeysockets/baileys').proto.IWebMessageInfo} message
 */
export function extractMessageContent(message) {
  const m = message.message;
  if (!m) return { text: '', mediaType: null, quoted: null };

  const text =
    m.conversation ??
    m.extendedTextMessage?.text ??
    m.imageMessage?.caption ??
    m.videoMessage?.caption ??
    '';

  const mediaType = MEDIA_TYPES.find((type) => m[type]) ?? null;

  const quotedMessage = m.extendedTextMessage?.contextInfo?.quotedMessage ?? null;

  return { text: text.trim(), mediaType, quoted: quotedMessage };
}

/**
 * @param {string} text
 * @returns {boolean}
 */
export function isCommand(text) {
  return typeof text === 'string' && text.startsWith(settings.prefix) && text.length > settings.prefix.length;
}

/**
 * Découpe "!sticker pack1 pack2" en { commandName: "sticker", args: ["pack1", "pack2"] }
 * @param {string} text
 */
export function parseCommand(text) {
  const withoutPrefix = text.slice(settings.prefix.length).trim();
  const [commandName, ...args] = withoutPrefix.split(/\s+/);
  return { commandName: commandName.toLowerCase(), args };
}
