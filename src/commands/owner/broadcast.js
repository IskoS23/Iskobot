/**
 * commands/owner/broadcast.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'broadcast',
  aliases: ['diffuser'],
  description: 'Diffuse un message à tous les groupes où le bot est présent (owner uniquement)',
  ownerOnly: true,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const message = args.join(' ');
    if (!message) {
      await ctx.sock.sendMessage(ctx.from, { text: t('owner.broadcast.usage') });
      return;
    }

    const groups = await ctx.sock.groupFetchAllParticipating();
    const groupJids = Object.keys(groups);

    let sent = 0;
    for (const jid of groupJids) {
      try {
        await ctx.sock.sendMessage(jid, { text: `${t('owner.broadcast.prefix')}\n\n${message}` });
        sent += 1;
      } catch {
        // groupe injoignable (bot retiré entre-temps) : on continue avec les autres
      }
    }

    await ctx.sock.sendMessage(ctx.from, {
      text: t('owner.broadcast.success', { sent, total: groupJids.length }),
    });
  },
};
