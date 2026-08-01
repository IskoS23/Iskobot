/**
 * commands/downloader/playmp3.js
 */

import { readFile, unlink } from 'node:fs/promises';
import { downloadAudio } from '../../services/downloader/ytdlp.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'playmp3',
  aliases: ['play', 'mp3'],
  description: 'Télécharge uniquement l\'audio (MP3) d\'une vidéo YouTube/TikTok/etc.',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const url = args[0];
    if (!url || !url.startsWith('http')) {
      await ctx.sock.sendMessage(ctx.from, { text: t('downloader.playmp3.usage') });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, { text: t('downloader.playmp3.extracting') });

    let filePath;
    try {
      filePath = await downloadAudio(url);
      const buffer = await readFile(filePath);
      await ctx.sock.sendMessage(ctx.from, { audio: buffer, mimetype: 'audio/mpeg' });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: `❌ ${t('downloader.download.failed')}` });
    } finally {
      if (filePath) await unlink(filePath).catch(() => {});
    }
  },
};
