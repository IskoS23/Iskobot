/**
 * commands/admin/tagall.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'tagall',
  aliases: ['everyone'],
  description: 'Mentionne tous les membres du groupe',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx, args) {
    const metadata = await ctx.sock.groupMetadata(ctx.from);
    const participants = metadata.participants.map((p) => p.id);
    const message = args.join(' ') || t('admin.tagall.default_message');

    const mentionLines = participants.map((jid) => `@${jid.split('@')[0]}`).join(' ');

    await ctx.sock.sendMessage(ctx.from, {
      text: `${message}\n\n${mentionLines}`,
      mentions: participants,
    });
  },
};
