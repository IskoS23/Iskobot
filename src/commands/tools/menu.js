/**
 * commands/tools/menu.js
 * Génère dynamiquement le menu à partir du registre de commandes
 * chargé — jamais de liste codée en dur qui pourrait devenir obsolète.
 */

import { getCommandRegistry } from '../../handlers/commandHandler.js';
import { settings } from '../../config/settings.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'menu',
  aliases: ['help', 'aide'],
  description: 'Affiche la liste des commandes disponibles',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const registry = getCommandRegistry();
    const byCategory = new Map();

    for (const command of new Set(registry.values())) {
      const list = byCategory.get(command.category) ?? [];
      list.push(command.name);
      byCategory.set(command.category, list);
    }

    let text = `${t('tools.menu.title', { botName: settings.botName, prefix: settings.prefix })}\n\n`;
    for (const [category, names] of byCategory) {
      text += `*${category.toUpperCase()}*\n${names.map((n) => `• ${settings.prefix}${n}`).join('\n')}\n\n`;
    }

    await ctx.sock.sendMessage(ctx.from, { text: text.trim() });
  },
};
