/**
 * commands/media/sticker.js
 */

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { imageToSticker } from '../../services/media/sticker.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'sticker',
  aliases: ['s', 'sticker'],
  description: 'Convertit une image (citée ou envoyée avec la commande) en sticker',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const target = ctx.quoted
      ? { message: ctx.quoted }
      : ctx.mediaType === 'imageMessage'
        ? ctx.raw
        : null;

    if (!target) {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.sticker.usage') });
      return;
    }

    try {
      const buffer = await downloadMediaMessage(target, 'buffer', {});
      const stickerBuffer = await imageToSticker(buffer);
      await ctx.sock.sendMessage(ctx.from, { sticker: stickerBuffer });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.sticker.error') });
    }
  },
};
