/**
 * tests/games.test.js
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import diceCommand from '../src/commands/games/dice.js';
import rpsCommand from '../src/commands/games/rps.js';

function makeCtx() {
  const sent = [];
  return {
    from: 'group@g.us',
    sock: {
      sendMessage: async (jid, payload) => {
        sent.push(payload.text);
        return { key: {} };
      },
    },
    sent,
  };
}

describe('commands/games/dice', () => {
  afterEach(() => vi.restoreAllMocks());

  it('annonce toujours un résultat entre 1 et 6', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999); // borne haute -> 6
    const ctx = makeCtx();
    await diceCommand.execute(ctx);
    expect(ctx.sent[0]).toContain('6');
  });

  it('gère la borne basse (0 -> résultat 1)', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const ctx = makeCtx();
    await diceCommand.execute(ctx);
    expect(ctx.sent[0]).toContain('1');
  });
});

describe('commands/games/rps', () => {
  afterEach(() => vi.restoreAllMocks());

  it('demande l\'usage si aucun choix n\'est fourni', async () => {
    const ctx = makeCtx();
    await rpsCommand.execute(ctx, []);
    expect(ctx.sent[0]).toMatch(/usage/i);
  });

  it('rejette un choix invalide comme s\'il n\'y en avait pas', async () => {
    const ctx = makeCtx();
    await rpsCommand.execute(ctx, ['fromage']);
    expect(ctx.sent[0]).toMatch(/usage/i);
  });

  it('déclare une égalité quand le bot choisit la même option', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); // CHOICES[0] = 'pierre'
    const ctx = makeCtx();
    await rpsCommand.execute(ctx, ['pierre']);
    expect(ctx.sent[0]).toContain('Égalité');
  });
});
