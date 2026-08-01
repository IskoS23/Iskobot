/**
 * tests/antiSpam.test.js
 */

import { describe, it, expect } from 'vitest';
import { antiSpamMiddleware } from '../src/middlewares/antiSpam.js';

describe('antiSpamMiddleware', () => {
  it('laisse passer jusqu\'à ANTISPAM_MAX_MESSAGES (défaut 6) messages dans la fenêtre', () => {
    const ctx = { sender: 'spammer1@s.whatsapp.net' };
    for (let i = 0; i < 6; i++) {
      expect(antiSpamMiddleware(ctx)).toBe(true);
    }
  });

  it('bloque le message suivant une fois le seuil dépassé', () => {
    const ctx = { sender: 'spammer2@s.whatsapp.net' };
    for (let i = 0; i < 6; i++) antiSpamMiddleware(ctx);
    expect(antiSpamMiddleware(ctx)).toBe(false);
  });

  it('ne bloque jamais l\'owner, même en excès de messages', () => {
    const ctx = { sender: '22600000000@s.whatsapp.net' }; // OWNER_NUMBER défini dans tests/setup.js
    for (let i = 0; i < 20; i++) {
      expect(antiSpamMiddleware(ctx)).toBe(true);
    }
  });
});
