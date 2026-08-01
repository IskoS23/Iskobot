/**
 * tests/cooldown.test.js
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cooldownMiddleware } from '../src/middlewares/cooldown.js';

function makeCtx(sender, text = '!ping') {
  return { sender, text };
}

describe('cooldownMiddleware', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('laisse passer la première commande d\'un utilisateur', () => {
    expect(cooldownMiddleware(makeCtx('user1@s.whatsapp.net'))).toBe(true);
  });

  it('bloque une seconde commande immédiate (avant la fin du cooldown)', () => {
    const ctx = makeCtx('user2@s.whatsapp.net');
    expect(cooldownMiddleware(ctx)).toBe(true);
    expect(cooldownMiddleware(ctx)).toBe(false);
  });

  it('laisse à nouveau passer une commande une fois le cooldown écoulé', () => {
    const ctx = makeCtx('user3@s.whatsapp.net');
    expect(cooldownMiddleware(ctx)).toBe(true);
    vi.advanceTimersByTime(4000); // COMMAND_COOLDOWN_SECONDS par défaut = 3s
    expect(cooldownMiddleware(ctx)).toBe(true);
  });

  it('ignore le cooldown pour un message qui n\'est pas une commande', () => {
    const ctx = makeCtx('user4@s.whatsapp.net', 'juste un message normal');
    expect(cooldownMiddleware(ctx)).toBe(true);
    expect(cooldownMiddleware(ctx)).toBe(true);
  });
});
