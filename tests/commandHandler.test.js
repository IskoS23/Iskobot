/**
 * tests/commandHandler.test.js
 * Vérifie le registre fusionné (commandes natives + plugins) et les
 * garde-fous du dispatcher, sans socket Baileys réel.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  loadCommands: vi.fn(),
  loadPlugins: vi.fn(),
  isOwner: vi.fn(),
  isGroupAdmin: vi.fn(),
}));

vi.mock('../src/lib/commandLoader.js', () => ({ loadCommands: mocks.loadCommands }));
vi.mock('../src/handlers/pluginHandler.js', () => ({ loadPlugins: mocks.loadPlugins }));
vi.mock('../src/lib/permissions.js', () => ({
  isOwner: mocks.isOwner,
  isGroupAdmin: mocks.isGroupAdmin,
}));

const { initCommandRegistry, dispatchCommand, getCommandRegistry } = await import(
  '../src/handlers/commandHandler.js'
);

let nativeCommand;

function makeCtx(overrides = {}) {
  return {
    sock: { sendMessage: vi.fn().mockResolvedValue({}) },
    from: 'group@g.us',
    sender: 'user@s.whatsapp.net',
    isGroup: true,
    text: '!hello',
    raw: {},
    ...overrides,
  };
}

beforeEach(async () => {
  vi.clearAllMocks();
  mocks.isOwner.mockReturnValue(false);
  mocks.isGroupAdmin.mockResolvedValue(true);

  const native = { name: 'ping', aliases: ['p'], execute: vi.fn().mockResolvedValue() };
  nativeCommand = native;
  const plugin = { name: 'hello', aliases: ['hi'], category: 'plugins', execute: vi.fn().mockResolvedValue() };
  const collision = { name: 'ping', execute: vi.fn().mockResolvedValue() };

  mocks.loadCommands.mockResolvedValue(new Map([['ping', native], ['p', native]]));
  mocks.loadPlugins.mockResolvedValue(new Map([
    ['hello', plugin],
    ['hi', plugin],
    ['ping', collision],
  ]));

  await initCommandRegistry();
});

describe('initCommandRegistry', () => {
  it('fusionne plugins et commandes natives en gardant la priorité aux natives', () => {
    const registry = getCommandRegistry();
    expect(registry.get('hello')?.category).toBe('plugins');
    expect(registry.get('hi')).toBe(registry.get('hello'));
    expect(registry.get('ping')?.execute).not.toBe(registry.get('hello')?.execute);
    expect(registry.get('ping')).toBe(nativeCommand);
  });
});

describe('dispatchCommand', () => {
  it('exécute un plugin comme une commande et lui passe les arguments', async () => {
    const ctx = makeCtx();
    await dispatchCommand(ctx, 'hello', ['monde']);
    expect(getCommandRegistry().get('hello').execute).toHaveBeenCalledWith(ctx, ['monde']);
  });

  it('ignore silencieusement une commande inconnue', async () => {
    const ctx = makeCtx();
    await dispatchCommand(ctx, 'inconnue', []);
    expect(ctx.sock.sendMessage).not.toHaveBeenCalled();
  });

  it('refuse une commande ownerOnly à un simple utilisateur', async () => {
    const command = { name: 'secret', ownerOnly: true, execute: vi.fn() };
    getCommandRegistry().set('secret', command);

    const ctx = makeCtx();
    await dispatchCommand(ctx, 'secret', []);

    expect(command.execute).not.toHaveBeenCalled();
    expect(ctx.sock.sendMessage).toHaveBeenCalledWith(ctx.from, { text: '⛔ Commande réservée au propriétaire du bot.' });
  });

  it('refuse une commande adminOnly à un non-admin', async () => {
    mocks.isGroupAdmin.mockResolvedValue(false);
    const command = { name: 'kick', adminOnly: true, groupOnly: true, execute: vi.fn() };
    getCommandRegistry().set('kick', command);

    const ctx = makeCtx();
    await dispatchCommand(ctx, 'kick', []);

    expect(command.execute).not.toHaveBeenCalled();
    expect(ctx.sock.sendMessage).toHaveBeenCalledWith(ctx.from, { text: '⛔ Commande réservée aux administrateurs du groupe.' });
  });

  it('refuse une commande groupOnly en message privé', async () => {
    const command = { name: 'tagall', groupOnly: true, execute: vi.fn() };
    getCommandRegistry().set('tagall', command);

    const ctx = makeCtx({ isGroup: false });
    await dispatchCommand(ctx, 'tagall', []);

    expect(command.execute).not.toHaveBeenCalled();
    expect(ctx.sock.sendMessage).toHaveBeenCalledWith(ctx.from, { text: '⚠️ Cette commande ne fonctionne que dans un groupe.' });
  });

  it('isole une erreur d’exécution et répond par un message générique', async () => {
    const command = { name: 'boom', execute: vi.fn().mockRejectedValue(new Error('boom')) };
    getCommandRegistry().set('boom', command);

    const ctx = makeCtx();
    await dispatchCommand(ctx, 'boom', []);

    expect(ctx.sock.sendMessage).toHaveBeenCalledWith(ctx.from, {
      text: '❌ Une erreur est survenue pendant l\'exécution de cette commande.',
    });
  });
});
