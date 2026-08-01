/**
 * commands/media/ocr.js
 */

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { extractText } from '../../services/media/ocr.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'ocr',
  aliases: ['lire'],
  description: 'Extrait le texte d\'une image (réponds à une image avec !ocr)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    if (!ctx.quoted?.imageMessage && ctx.mediaType !== 'imageMessage') {
      await ctx.sock.sendMessage(ctx.from, { text: t('media.ocr.usage') });
      return;
    }

    const target = ctx.quoted ? { message: ctx.quoted } : ctx.raw;

    await ctx.sock.sendMessage(ctx.from, { text: t('media.ocr.reading') });

    try {
      const buffer = await downloadMediaMessage(target, 'buffer', {});
      const text = await extractText(buffer);

      await ctx.sock.sendMessage(ctx.from, {
        text: text ? `${t('media.ocr.detected')}\n\n${text}` : t('media.ocr.no_text'),
      });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: `❌ ${t('media.ocr.error')}` });
    }
  },
};
