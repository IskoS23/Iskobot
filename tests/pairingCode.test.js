/**
 * tests/pairingCode.test.js
 * Vérifie que le code d'appairage est réellement transmis à
 * l'utilisateur (affiché dans le terminal) et qu'il lie le bon numéro.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

const { settings } = vi.hoisted(() => ({
  settings: {
    authMethod: 'pairing',
    ownerNumber: '22600000000',
    botNumber: '22611111111',
  },
}));

vi.mock('../src/config/settings.js', () => ({ settings }));
vi.mock('@whiskeysockets/baileys', () => ({ DisconnectReason: { loggedOut: 401 } }));

const { requestPairingCode } = await import('../src/core/connection.js');

afterEach(() => {
  vi.restoreAllMocks();
});

describe('requestPairingCode', () => {
  it('affiche le code dans le terminal et utilise le numéro du bot', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const sock = {
      authState: { creds: { registered: false } },
      requestPairingCode: vi.fn().mockResolvedValue('ABCD1234'),
    };

    await requestPairingCode(sock);

    expect(sock.requestPairingCode).toHaveBeenCalledWith('22611111111');
    expect(write).toHaveBeenCalledWith(expect.stringContaining("Code d'appairage : ABCD1234"));
    expect(write).toHaveBeenCalledWith(expect.stringContaining('Lier avec un numéro'));
  });

  it('ne redemande pas de code sur une session déjà enregistrée', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const sock = {
      authState: { creds: { registered: true } },
      requestPairingCode: vi.fn(),
    };

    await requestPairingCode(sock);

    expect(sock.requestPairingCode).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });
});
