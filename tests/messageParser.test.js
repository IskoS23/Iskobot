/**
 * tests/messageParser.test.js
 */

import { describe, it, expect } from 'vitest';
import { isCommand, parseCommand } from '../src/lib/messageParser.js';

describe('messageParser', () => {
  it('détecte une commande avec le préfixe par défaut', () => {
    expect(isCommand('!ping')).toBe(true);
    expect(isCommand('bonjour')).toBe(false);
    expect(isCommand('!')).toBe(false);
  });

  it('extrait le nom de commande et les arguments', () => {
    const { commandName, args } = parseCommand('!sticker pack1 pack2');
    expect(commandName).toBe('sticker');
    expect(args).toEqual(['pack1', 'pack2']);
  });

  it('gère une commande sans argument', () => {
    const { commandName, args } = parseCommand('!ping');
    expect(commandName).toBe('ping');
    expect(args).toEqual([]);
  });
});
