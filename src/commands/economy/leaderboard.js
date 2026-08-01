/**
 * commands/economy/leaderboard.js
 */

import { getLeaderboard } from '../../database/repositories/userRepository.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'leaderboard',
  aliases: ['classement', 'top'],
  description: 'Affiche le classement (xp ou balance)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const field = args[0] === 'balance' ? 'balance' : 'xp';
    const results = getLeaderboard(field, 10);

    if (results.length === 0) {
      await ctx.sock.sendMessage(ctx.from, { text: t('economy.leaderboard.empty') });
      return;
    }

    const icon = field === 'balance' ? '💰' : '✨';
    const lines = results.map(
      (u, i) => `${i + 1}. @${u.jid.split('@')[0]} — ${icon} ${field === 'balance' ? u.balance : u.xp}`,
    );

    await ctx.sock.sendMessage(ctx.from, {
      text: `${t('economy.leaderboard.title', { field })}\n\n${lines.join('\n')}`,
      mentions: results.map((u) => u.jid),
    });
  },
};
