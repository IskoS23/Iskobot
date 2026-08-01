/**
 * commands/economy/daily.js
 */

import { claimDaily } from '../../database/repositories/userRepository.js';
import { t } from '../../lib/i18n.js';

const DAILY_AMOUNT = 100;

export default {
  name: 'daily',
  aliases: ['quotidien'],
  description: 'Réclame ta récompense journalière',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const result = claimDaily(ctx.sender, DAILY_AMOUNT);

    if (!result.success) {
      await ctx.sock.sendMessage(ctx.from, { text: t('economy.daily.wait', { hours: result.hoursRemaining }) });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, {
      text: t('economy.daily.claimed', { amount: DAILY_AMOUNT, balance: result.balance }),
    });
  },
};
