/**
 * commands/economy/profile.js
 */

import { getOrCreateUser } from '../../database/repositories/userRepository.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'profile',
  aliases: ['profil', 'rank'],
  description: 'Affiche ton profil (XP, niveau, solde)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const user = getOrCreateUser(ctx.sender);

    await ctx.sock.sendMessage(ctx.from, {
      text: t('economy.profile.title', { level: user.level, xp: user.xp, balance: user.balance }),
      mentions: [ctx.sender],
    });
  },
};
