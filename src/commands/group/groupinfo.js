/**
 * commands/group/groupinfo.js
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'groupinfo',
  aliases: ['infogroupe'],
  description: 'Affiche les informations du groupe',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: true,
  async execute(ctx) {
    const metadata = await ctx.sock.groupMetadata(ctx.from);
    const admins = metadata.participants.filter((p) => p.admin).length;

    const title = t('group.groupinfo.title', {
      name: metadata.subject,
      members: metadata.participants.length,
      admins,
      createdAt: new Date(metadata.creation * 1000).toLocaleDateString(),
    });

    await ctx.sock.sendMessage(ctx.from, {
      text: title + (metadata.desc ? `\n\n${metadata.desc}` : ''),
    });
  },
};
