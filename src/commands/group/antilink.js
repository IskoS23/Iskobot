/**
 * commands/group/antilink.js
 */

import { updateGroupSettings, getGroupSettings, getOrCreateGroup } from '../../database/repositories/groupRepository.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'antilink',
  aliases: [],
  description: 'Active ou désactive la suppression automatique des liens : !antilink on|off',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx, args) {
    getOrCreateGroup(ctx.from);
    const arg = args[0]?.toLowerCase();

    if (arg === 'on') updateGroupSettings(ctx.from, { antiLink: true });
    else if (arg === 'off') updateGroupSettings(ctx.from, { antiLink: false });
    else {
      const current = getGroupSettings(ctx.from);
      await ctx.sock.sendMessage(ctx.from, {
        text: t('group.antilink.usage', { status: current?.antiLink ? 'ON' : 'OFF' }),
      });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, {
      text: arg === 'on' ? t('group.antilink.enabled') : t('group.antilink.disabled'),
    });
  },
};
