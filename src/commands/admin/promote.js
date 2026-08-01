/**
 * commands/admin/promote.js
 */

import { resolveTarget } from '../../lib/targetResolver.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'promote',
  aliases: ['promouvoir'],
  description: 'Promeut un membre administrateur (répondre à son message ou le mentionner)',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx) {
    const target = resolveTarget(ctx);
    if (!target) {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.no_target') });
      return;
    }

    await ctx.sock.groupParticipantsUpdate(ctx.from, [target], 'promote');
    await ctx.sock.sendMessage(ctx.from, { text: t('admin.promote.success'), mentions: [target] });
  },
};
