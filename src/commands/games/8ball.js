/**
 * commands/games/8ball.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: '8ball',
  aliases: ['boule'],
  description: 'Pose une question à la boule magique : !8ball <question>',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    if (args.length === 0) {
      await ctx.sock.sendMessage(ctx.from, { text: t('games.8ball.usage') });
      return;
    }

    const answers = t('games.8ball.answers');
    const answer = answers[Math.floor(Math.random() * answers.length)];
    await ctx.sock.sendMessage(ctx.from, { text: `🎱 ${answer}` });
  },
};
