/**
 * commands/admin/resetwarn.js
 */

import { clearWarnings } from '../../database/repositories/warningRepository.js';
import { resolveTarget } from '../../lib/targetResolver.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'resetwarn',
  aliases: ['clearwarn'],
  description: 'Remet à zéro les avertissements d\'un membre dans ce groupe',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx) {
    const target = resolveTarget(ctx);
    if (!target) {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.no_target') });
      return;
    }

    clearWarnings(target, ctx.from);
    await ctx.sock.sendMessage(ctx.from, { text: t('admin.resetwarn.success'), mentions: [target] });
  },
};
