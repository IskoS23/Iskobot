/**
 * commands/economy/badges.js
 */

import { getUserBadges } from '../../database/repositories/badgeRepository.js';
import { BADGE_CATALOG } from '../../constants/badges.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'badges',
  aliases: ['badge'],
  description: 'Affiche tes badges débloqués',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx) {
    const owned = getUserBadges(ctx.sender);
    const ownedKeys = new Set(owned.map((b) => b.badgeKey));

    const lines = BADGE_CATALOG.map((b) =>
      ownedKeys.has(b.key) ? `✅ ${t(`badges.${b.key}`)}` : `🔒 ${t(`badges.${b.key}`)} (niveau ${b.minLevel})`,
    );

    await ctx.sock.sendMessage(ctx.from, { text: `${t('economy.badges.title')}\n\n${lines.join('\n')}` });
  },
};
