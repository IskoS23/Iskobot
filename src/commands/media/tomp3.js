/**
 * commands/media/tomp3.js
 */

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { readFile, unlink } from 'node:fs/promises';
import { convertToMp3 } from '../../services/media/converter.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'tomp3',
  aliases: ['audio'],
  description: 'Extrait l\'audio d\'une vidéo (réponds à une vidéo ou un audio)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const quotedMedia = ctx.quoted?.videoMessage || ctx.quoted?.audioMessage;
    if (!quotedMedia) {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.tomp3.usage') });
      return;
    }

    let outputPath;
    try {
      const buffer = await downloadMediaMessage({ message: ctx.quoted }, 'buffer', {});
      outputPath = await convertToMp3(buffer);
      const mp3Buffer = await readFile(outputPath);
      await ctx.sock.sendMessage(ctx.from, { audio: mp3Buffer, mimetype: 'audio/mpeg' });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.error_generic') });
    } finally {
      if (outputPath) await unlink(outputPath).catch(() => {});
    }
  },
};
