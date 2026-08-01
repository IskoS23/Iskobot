/**
 * commands/owner/maintenance.js
 */

import { setMaintenanceMode, isMaintenanceMode } from '../../middlewares/maintenance.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'maintenance',
  aliases: ['maint'],
  description: 'Active ou désactive le mode maintenance (owner uniquement)',
  ownerOnly: true,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const arg = args[0]?.toLowerCase();

    if (arg === 'on') setMaintenanceMode(true);
    else if (arg === 'off') setMaintenanceMode(false);
    else {
      await ctx.sock.sendMessage(ctx.from, {
        text: t('owner.maintenance.usage', { status: isMaintenanceMode() ? 'ON' : 'OFF' }),
      });
      return;
    }

    await ctx.sock.sendMessage(ctx.from, {
      text: t('owner.maintenance.updated', { status: isMaintenanceMode() ? 'ON' : 'OFF' }),
    });
  },
};
