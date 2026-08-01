/**
 * commands/owner/restart.js
 * Nécessite un gestionnaire de processus qui relance automatiquement
 * le bot après un exit (pm2, systemd, ou `npm run dev` avec --watch).
 * Sans ça, cette commande arrête simplement le bot.
 */

import { t } from '../../lib/i18n.js';

export default {
  name: 'restart',
  aliases: ['redemarrer'],
  description: 'Redémarre le bot (owner uniquement, nécessite pm2 ou équivalent)',
  ownerOnly: true,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    await ctx.sock.sendMessage(ctx.from, { text: t('owner.restart.restarting') });
    process.exit(0);
  },
};
