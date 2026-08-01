/**
 * tests/permissions.test.js
 */

import { describe, it, expect } from 'vitest';
import { isOwner } from '../src/lib/permissions.js';

describe('permissions.isOwner', () => {
  it('reconnaît le numéro owner configuré (OWNER_NUMBER=22600000000 dans tests/setup.js)', () => {
    expect(isOwner('22600000000@s.whatsapp.net')).toBe(true);
  });

  it('reconnaît le owner même avec un suffixe de device (":12")', () => {
    expect(isOwner('22600000000:12@s.whatsapp.net')).toBe(true);
  });

  it('rejette un autre numéro', () => {
    expect(isOwner('33612345678@s.whatsapp.net')).toBe(false);
  });

  it('gère un JID vide ou invalide sans lever d\'exception', () => {
    expect(isOwner(undefined)).toBe(false);
    expect(isOwner('')).toBe(false);
  });
});
