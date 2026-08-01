/**
 * commands/ai/ask.js
 */

import { askAi } from '../../services/ai/index.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'ask',
  aliases: ['ia', 'ai'],
  description: 'Pose une question à l\'IA conversationnelle',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const prompt = args.join(' ');
    if (!prompt) {
      await ctx.sock.sendMessage(ctx.from, { text: t('ai.ask.usage') });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, { text: t('ai.ask.thinking') });

    try {
      const answer = await askAi(prompt);
      await ctx.sock.sendMessage(ctx.from, { text: answer });
    } catch (error) {
      const message = error.message?.includes('Aucun provider') ? t('ai.ask.no_provider') : t('common.error_generic');
      await ctx.sock.sendMessage(ctx.from, { text: `❌ ${message}` });
    }
  },
};
