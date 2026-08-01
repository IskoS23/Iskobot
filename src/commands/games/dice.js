/**
 * commands/games/dice.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'dice',
  aliases: ['de'],
  description: 'Lance un dé virtuel (1-6)',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const result = Math.floor(Math.random() * 6) + 1;
    await ctx.sock.sendMessage(ctx.from, { text: t('games.dice.result', { result }) });
  },
};
