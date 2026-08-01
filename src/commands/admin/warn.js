/**
 * commands/admin/warn.js
 */

import { addWarning } from '../../database/repositories/warningRepository.js';
import { resolveTarget } from '../../lib/targetResolver.js';
import { MAX_WARNINGS_BEFORE_KICK } from '../../constants/moderation.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'warn',
  aliases: ['avertir'],
  description: 'Avertit un membre (exclusion automatique au 3ᵉ avertissement)',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx, args) {
    const target = resolveTarget(ctx);
    if (!target) {
      await ctx.sock.sendMessage(ctx.from, { text: t('common.no_target') });
      return;
    }

    const reason = args.join(' ') || t('admin.warn.default_reason');
    const count = addWarning(target, ctx.from, reason);

    if (count >= MAX_WARNINGS_BEFORE_KICK) {
      await ctx.sock.groupParticipantsUpdate(ctx.from, [target], 'remove');
      await ctx.sock.sendMessage(ctx.from, {
        text: t('admin.warn.kicked', { count, max: MAX_WARNINGS_BEFORE_KICK }),
        mentions: [target],
      });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, {
      text: t('admin.warn.warned', { count, max: MAX_WARNINGS_BEFORE_KICK, reason }),
      mentions: [target],
    });
  },
};
