/**
 * commands/downloader/download.js
 * Une seule commande pour toutes les plateformes supportées par
 * yt-dlp (YouTube, TikTok, Instagram, Facebook) — évite 4 commandes
 * quasi-identiques à maintenir séparément.
 */

import { readFile, unlink } from 'node:fs/promises';
import { downloadMedia } from '../../services/downloader/ytdlp.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'download',
  aliases: ['dl', 'yt', 'tiktok', 'ig', 'fb'],
  description: 'Télécharge une vidéo YouTube, TikTok, Instagram ou Facebook',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const url = args[0];
    if (!url || !url.startsWith('http')) {
      await ctx.sock.sendMessage(ctx.from, { text: t('downloader.download.usage') });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, { text: t('downloader.download.downloading') });

    let filePath;
    try {
      filePath = await downloadMedia(url);
      const buffer = await readFile(filePath);
      await ctx.sock.sendMessage(ctx.from, { video: buffer, caption: t('downloader.download.caption') });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: `❌ ${t('downloader.download.failed')}` });
    } finally {
      if (filePath) await unlink(filePath).catch(() => {});
    }
  },
};
