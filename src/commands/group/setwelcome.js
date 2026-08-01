/**
 * commands/group/setwelcome.js
 */

import { updateGroupSettings } from '../../database/repositories/groupRepository.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'setwelcome',
  aliases: ['bienvenue'],
  description: 'Définit le message de bienvenue du groupe (utilise @user et {group})',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx, args) {
    const message = args.join(' ');
    if (!message) {
      await ctx.sock.sendMessage(ctx.from, { text: t('group.setwelcome.usage') });
      return;
    }

    updateGroupSettings(ctx.from, { welcomeMessage: message, welcomeEnabled: true });
    await ctx.sock.sendMessage(ctx.from, { text: t('group.setwelcome.success') });
  },
};
