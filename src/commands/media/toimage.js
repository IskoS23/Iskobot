/**
 * commands/media/toimage.js
 */

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';
import { t } from '../../lib/i18n.js';

export default {
  name: 'toimage',
  aliases: ['toimg'],
  description: 'Convertit un sticker en image (réponds à un sticker)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    if (!ctx.quoted?.stickerMessage) {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.toimage.usage') });
      return;
    }

    try {
      const buffer = await downloadMediaMessage({ message: ctx.quoted }, 'buffer', {});
      const imageBuffer = await sharp(buffer).png().toBuffer();
      await ctx.sock.sendMessage(ctx.from, { image: imageBuffer });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.toimage.error') });
    }
  },
};
