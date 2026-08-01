/**
 * commands/media/togif.js
 */

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { readFile, unlink } from 'node:fs/promises';
import { convertToGif } from '../../services/media/converter.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'togif',
  aliases: ['gif'],
  description: 'Convertit une vidéo en GIF animé (réponds à une vidéo, 10s max)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    if (!ctx.quoted?.videoMessage) {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.togif.usage') });
      return;
    }

    let outputPath;
    try {
      const buffer = await downloadMediaMessage({ message: ctx.quoted }, 'buffer', {});
      outputPath = await convertToGif(buffer);
      const gifBuffer = await readFile(outputPath);
      await ctx.sock.sendMessage(ctx.from, { video: gifBuffer, gifPlayback: true });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.error_generic') });
    } finally {
      if (outputPath) await unlink(outputPath).catch(() => {});
    }
  },
};
