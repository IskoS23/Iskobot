/**
 * tests/targetResolver.test.js
 */

import { describe, it, expect } from 'vitest';
import { resolveTarget } from '../src/lib/targetResolver.js';

function makeCtx({ participant, mentionedJid } = {}) {
  return {
    raw: {
      message: {
        extendedTextMessage: {
          contextInfo: {
            participant,
            mentionedJid,
          },
        },
      },
    },
  };
}

describe('targetResolver', () => {
  it('priorise le participant du message cité sur les mentions', () => {
    const ctx = makeCtx({ participant: 'a@s.whatsapp.net', mentionedJid: ['b@s.whatsapp.net'] });
    expect(resolveTarget(ctx)).toBe('a@s.whatsapp.net');
  });

  it('retombe sur la première mention si aucun message n\'est cité', () => {
    const ctx = makeCtx({ mentionedJid: ['b@s.whatsapp.net', 'c@s.whatsapp.net'] });
    expect(resolveTarget(ctx)).toBe('b@s.whatsapp.net');
  });

  it('retourne null si ni citation ni mention', () => {
    const ctx = makeCtx();
    expect(resolveTarget(ctx)).toBeNull();
  });

  it('retourne null si le message n\'a pas de contextInfo du tout', () => {
    const ctx = { raw: { message: {} } };
    expect(resolveTarget(ctx)).toBeNull();
  });
});
