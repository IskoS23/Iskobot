/**
 * tests/phonePrompt.test.js
 * Vérifie la saisie des numéros au démarrage : normalisation,
 * validation, non-persistance et modes interactif / non interactif.
 */

import { describe, expect, it, vi } from 'vitest';

// readline est simulé : on contrôle les réponses sans ouvrir de vrai TTY.
const { answers } = vi.hoisted(() => ({ answers: [] }));

vi.mock('node:readline/promises', () => ({
  createInterface: () => ({
    question: async () => answers.shift() ?? '',
    close: () => {},
  }),
}));

const {
  isValidPhone,
  maskPhone,
  promptNumbers,
  sanitizePhone,
  shouldPrompt,
} = await import('../scripts/phonePrompt.js');

function fakeOutput() {
  return { isTTY: true, write: vi.fn() };
}

function setAnswers(...lines) {
  answers.length = 0;
  answers.push(...lines);
}

describe('phonePrompt', () => {
  it('normalise et valide les numéros', () => {
    expect(sanitizePhone('+226 00 11 22 33')).toBe('22600112233');
    expect(isValidPhone('22600112233')).toBe(true);
    expect(isValidPhone('123')).toBe(false);
    expect(isValidPhone('22600abc11')).toBe(false);
  });

  it('masque un numéro déjà configuré', () => {
    expect(maskPhone('22600112233')).toBe('22•••••••33');
    expect(maskPhone('')).toBe('');
  });

  it('désactive la saisie hors terminal interactif', () => {
    const tty = { input: { isTTY: true }, output: { isTTY: true } };
    expect(shouldPrompt({ ...tty, env: {} })).toBe(true);
    expect(shouldPrompt({ ...tty, env: { NODE_ENV: 'test' } })).toBe(false);
    expect(shouldPrompt({ ...tty, env: { CI: 'true' } })).toBe(false);
    expect(shouldPrompt({ ...tty, env: { ISKO_NO_PROMPT: '1' } })).toBe(false);
    expect(shouldPrompt({ input: { isTTY: false }, output: { isTTY: true }, env: {} })).toBe(false);
  });

  it('demande le numéro owner et corrige une saisie invalide', async () => {
    setAnswers('123', '22600112233');
    const env = { AUTH_METHOD: 'qr' };

    const prompted = await promptNumbers({
      input: { isTTY: true },
      output: fakeOutput(),
      env,
    });

    expect(prompted).toBe(true);
    expect(env.OWNER_NUMBER).toBe('22600112233');
    expect(env.BOT_NUMBER).toBeUndefined();
  });

  it('conserve la valeur existante si la saisie est vide', async () => {
    setAnswers('');
    const env = { OWNER_NUMBER: '22600000000' };

    await promptNumbers({ input: { isTTY: true }, output: fakeOutput(), env });

    expect(env.OWNER_NUMBER).toBe('22600000000');
  });

  it('demande aussi le numéro du bot en mode pairing', async () => {
    setAnswers('22611111111', '22622222222');
    const env = { AUTH_METHOD: 'pairing' };

    await promptNumbers({ input: { isTTY: true }, output: fakeOutput(), env });

    expect(env.OWNER_NUMBER).toBe('22611111111');
    expect(env.BOT_NUMBER).toBe('22622222222');
  });

  it('ne demande rien et ne modifie rien en mode non interactif', async () => {
    const env = {};
    const prompted = await promptNumbers({
      input: { isTTY: false },
      output: fakeOutput(),
      env,
    });

    expect(prompted).toBe(false);
    expect(env).toEqual({});
  });
});
