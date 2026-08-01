/**
 * commands/games/rps.js
 */

import { t } from '../../lib/i18n.js';

const CHOICES = ['pierre', 'feuille', 'ciseaux'];
const BEATS = { pierre: 'ciseaux', feuille: 'pierre', ciseaux: 'feuille' };
const EMOJI = { pierre: '🪨', feuille: '📄', ciseaux: '✂️' };

export default {
  name: 'rps',
  aliases: ['pfc'],
  description: 'Pierre-feuille-ciseaux contre le bot : !rps pierre|feuille|ciseaux',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  async execute(ctx, args) {
    const playerChoice = args[0]?.toLowerCase();

    if (!CHOICES.includes(playerChoice)) {
      await ctx.sock.sendMessage(ctx.from, { text: t('games.rps.usage') });
      return;
    }

    const botChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];

    let result;
    if (botChoice === playerChoice) result = t('games.rps.tie');
    else if (BEATS[playerChoice] === botChoice) result = t('games.rps.win');
    else result = t('games.rps.lose');

    await ctx.sock.sendMessage(ctx.from, {
      text: `${t('games.rps.you')} : ${EMOJI[playerChoice]} ${playerChoice}\n${t('games.rps.bot')} : ${EMOJI[botChoice]} ${botChoice}\n\n${result}`,
    });
  },
};
