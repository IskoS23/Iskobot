/**
 * commands/admin/mute.js
 * WhatsApp ne permet pas de faire taire un membre précis via l'API —
 * seule une restriction "groupe entier réservé aux admins" existe
 * (comme le fait le bouton natif WhatsApp). C'est ce que ce bot
 * reproduit ; pour cibler un individu, préfère !warn ou !kick.
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'mute',
  aliases: ['verrouiller'],
  description: 'Réserve l\'envoi de messages du groupe aux administrateurs',
  ownerOnly: false,
  adminOnly: true,
  groupOnly: true,
  async execute(ctx) {
    await ctx.sock.groupSettingUpdate(ctx.from, 'announcement');
    await ctx.sock.sendMessage(ctx.from, { text: t('admin.mute.success') });
  },
};
