/**
 * commands/group/setgoodbye.js
 */

import { updateGroupSettings } from '../../database/repositories/groupRepository.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'setgoodbye',
  aliases: ['aurevoir'],
  description: 'Définit le message d\'au revoir du groupe (utilise @user et {group})',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx, args) {
    const message = args.join(' ');
    if (!message) {
      await ctx.sock.sendMessage(ctx.from, { text: t('group.setgoodbye.usage') });
      return;
    }

    updateGroupSettings(ctx.from, { goodbyeMessage: message, goodbyeEnabled: true });
    await ctx.sock.sendMessage(ctx.from, { text: t('group.setgoodbye.success') });
  },
};
