/**
 * commands/tools/ping.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'ping',
  aliases: ['p'],
  description: 'Vérifie que le bot répond et affiche la latence',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const start = Date.now();
    const sent = await ctx.sock.sendMessage(ctx.from, { text: t('tools.ping.pinging') });
    const latency = Date.now() - start;

    await ctx.sock.sendMessage(ctx.from, {
      text: t('tools.ping.pong', { latency }),
      edit: sent.key,
    });
  },
};
