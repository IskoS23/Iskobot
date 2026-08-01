/**
 * commands/media/tovideo.js
 */

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { readFile, unlink } from 'node:fs/promises';
import { convertWebpToMp4 } from '../../services/media/converter.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'tovideo',
  aliases: ['tomp4'],
  description: 'Convertit un sticker animé en vidéo MP4 (réponds à un sticker)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    if (!ctx.quoted?.stickerMessage) {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.tovideo.usage') });
      return;
    }

    let outputPath;
    try {
      const buffer = await downloadMediaMessage({ message: ctx.quoted }, 'buffer', {});
      outputPath = await convertWebpToMp4(buffer);
      const videoBuffer = await readFile(outputPath);
      await ctx.sock.sendMessage(ctx.from, { video: videoBuffer });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.error_generic') });
    } finally {
      if (outputPath) await unlink(outputPath).catch(() => {});
    }
  },
};
