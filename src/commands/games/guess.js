/**
 * commands/games/guess.js
 * Jeu "devine le nombre" avec état conservé en mémoire par
 * discussion (Map). Pas de persistance nécessaire : une partie ne
 * survit pas à un redémarrage, ce qui est acceptable pour un mini-jeu.
 */

import { t } from '../../lib/i18n.js';

/** @type {Map<string, { target: number, min: number, max: number, attempts: number }>} */
const activeGames = new Map();

const MAX = 100;

export default {
  name: 'guess',
  aliases: ['deviner'],
  description: 'Devine un nombre entre 1 et 100 : !guess start puis !guess <nombre>',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const arg = args[0]?.toLowerCase();

    if (arg === 'start') {
      activeGames.set(ctx.from, {
        target: Math.floor(Math.random() * MAX) + 1,
        min: 1,
        max: MAX,
        attempts: 0,
      });
      await ctx.sock.sendMessage(ctx.from, { text: t('games.guess.started', { max: MAX }) });
      return;
    }

    const game = activeGames.get(ctx.from);
    if (!game) {
      await ctx.sock.sendMessage(ctx.from, { text: t('games.guess.no_game') });
      return;
    }

    const guess = Number(arg);
    if (!Number.isInteger(guess)) {
      await ctx.sock.sendMessage(ctx.from, { text: t('games.guess.invalid') });
      return;
    }

    game.attempts += 1;

    if (guess === game.target) {
      activeGames.delete(ctx.from);
      await ctx.sock.sendMessage(ctx.from, {
        text: t('games.guess.won', { target: game.target, attempts: game.attempts }),
      });
      return;
    }

    const hint = guess < game.target ? t('games.guess.higher') : t('games.guess.lower');
    await ctx.sock.sendMessage(ctx.from, { text: hint });
  },
};
