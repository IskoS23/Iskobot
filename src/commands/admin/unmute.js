/**
 * commands/admin/unmute.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'unmute',
  aliases: ['deverrouiller'],
  description: 'Réouvre l\'envoi de messages à tous les membres du groupe',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx) {
    await ctx.sock.groupSettingUpdate(ctx.from, 'not_announcement');
    await ctx.sock.sendMessage(ctx.from, { text: t('admin.unmute.success') });
  },
};
