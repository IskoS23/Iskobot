/**
 * commands/admin/kick.js
 */

import { resolveTarget } from '../../lib/targetResolver.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'kick',
  aliases: ['expulser'],
  description: 'Exclut un membre du groupe (répondre à son message ou le mentionner)',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx) {
    const target = resolveTarget(ctx);

    if (!target) {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.no_target') });
      return;
    }

    await ctx.sock.groupParticipantsUpdate(ctx.from, [target], 'remove');
    await ctx.sock.sendMessage(ctx.from, { text: t('admin.kick.success') });
  },
};
