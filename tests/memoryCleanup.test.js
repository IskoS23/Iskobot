/**
 * tests/memoryCleanup.test.js
 * Les états anti-spam et cooldown sont des Map en mémoire : elles doivent
 * purger les anciennes entrées pour ne pas croître indéfiniment.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { antiSpamMiddleware, getAntiSpamTrackedCount } = await import('../src/middlewares/antiSpam.js');
const { cooldownMiddleware, getCooldownTrackedCount } = await import('../src/middlewares/cooldown.js');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('nettoyage des états mémoire', () => {
  it('antiSpam supprime les expéditeurs inactifs', () => {
    antiSpamMiddleware({ sender: 'old@s.whatsapp.net' });
    expect(getAntiSpamTrackedCount()).toBe(1);

    vi.advanceTimersByTime(120_000);
    antiSpamMiddleware({ sender: 'new@s.whatsapp.net' });
    expect(getAntiSpamTrackedCount()).toBe(1);
  });

  it('cooldown supprime les anciennes commandes', () => {
    cooldownMiddleware({ sender: 'old@s.whatsapp.net', text: '!ping' });
    expect(getCooldownTrackedCount()).toBe(1);

    vi.advanceTimersByTime(120_000);
    cooldownMiddleware({ sender: 'new@s.whatsapp.net', text: '!ping' });
    expect(getCooldownTrackedCount()).toBe(1);
  });
});
