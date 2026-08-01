/**
 * commands/economy/give.js
 */

import { adjustBalance, getOrCreateUser } from '../../database/repositories/userRepository.js';
import { resolveTarget } from '../../lib/targetResolver.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'give',
  aliases: ['donner'],
  description: 'Transfère des pièces à la personne dont tu réponds au message',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const target = resolveTarget(ctx);
    const amount = Number(args[0]);

    if (!target || !Number.isInteger(amount) || amount <= 0) {
      await ctx.sock.sendMessage(ctx.from, { text: t('economy.give.usage') });
      return;
    }

    const sender = getOrCreateUser(ctx.sender);
    if (sender.balance < amount) {
      await ctx.sock.sendMessage(ctx.from, { text: t('economy.give.insufficient') });
      return;
    }

    adjustBalance(ctx.sender, -amount);
    adjustBalance(target, amount);

    await ctx.sock.sendMessage(ctx.from, {
      text: t('economy.give.success', { amount }),
      mentions: [ctx.sender, target],
    });
  },
};
