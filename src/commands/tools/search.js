/**
 * commands/tools/search.js
 */

import { searchWeb } from '../../services/search/webSearch.js';
import { t } from '../../lib/i18n.js';

export default {
  name: 'search',
  aliases: ['google', 'recherche'],
  description: 'Recherche sur le web : !search <requête>',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const query = args.join(' ');
    if (!query) {
      await ctx.sock.sendMessage(ctx.from, { text: t('tools.search.usage') });
      return;
    }

    try {
      const results = await searchWeb(query, 5);

      if (results.length === 0) {
        await ctx.sock.sendMessage(ctx.from, { text: t('tools.search.no_results') });
        return;
      }

      const text = results
        .map((r, i) => `${i + 1}. *${r.title}*\n${r.snippet}\n${r.url}`)
        .join('\n\n');

      await ctx.sock.sendMessage(ctx.from, {
        text: `${t('tools.search.results_title', { query })}\n\n${text}`,
      });
    } catch {
      await ctx.sock.sendMessage(ctx.from, { text: `❌ ${t('tools.search.unavailable')}` });
    }
  },
};
