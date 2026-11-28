/**
 * tests/repositories.test.js
 * Intégration SQLite réelle (fichier temporaire) : valide que les
 * migrations créent bien les tables et que les repositories respectent
 * leurs contrats.
 */

import { describe, it, expect, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tempDir = mkdtempSync(join(tmpdir(), 'iskobot-db-'));
process.env.DATABASE_PATH = join(tempDir, 'test.sqlite');

const { db } = await import('../src/database/client.js');
const { users } = await import('../src/database/schema.js');
const { getOrCreateUser, addXp, adjustBalance, claimDaily, getLeaderboard } = await import(
  '../src/database/repositories/userRepository.js'
);
const { getOrCreateGroup, getGroupSettings, updateGroupSettings } = await import(
  '../src/database/repositories/groupRepository.js'
);
const { addWarning, getWarningCount, clearWarnings } = await import(
  '../src/database/repositories/warningRepository.js'
);
const { awardBadge, getUserBadges } = await import('../src/database/repositories/badgeRepository.js');

afterAll(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

describe('base de données', () => {
  it('applique les migrations : la table users existe et est vide', () => {
    expect(db.select().from(users).all()).toEqual([]);
  });
});

describe('userRepository', () => {
  it('crée un utilisateur avec des valeurs par défaut', () => {
    const user = getOrCreateUser('new@s.whatsapp.net');
    expect(user).toMatchObject({ jid: 'new@s.whatsapp.net', xp: 0, level: 1, balance: 0 });
    expect(getOrCreateUser('new@s.whatsapp.net').jid).toBe(user.jid);
  });

  it('enregistre le nom connu lors du premier message', () => {
    const { user } = addXp('named@s.whatsapp.net', 5, 'Alice');
    expect(user.name).toBe('Alice');
    expect(getOrCreateUser('named@s.whatsapp.net').name).toBe('Alice');
  });

  it('calcule le niveau et signale le changement de niveau', () => {
    const first = addXp('xp@s.whatsapp.net', 100);
    expect(first.user.level).toBe(2);
    expect(first.leveledUp).toBe(true);

    const second = addXp('xp@s.whatsapp.net', 5);
    expect(second.leveledUp).toBe(false);
    expect(second.user.xp).toBe(105);
  });

  it('ne laisse pas le solde devenir négatif', () => {
    adjustBalance('balance@s.whatsapp.net', 10);
    expect(adjustBalance('balance@s.whatsapp.net', -50)).toBe(0);
  });

  it('autorise une seule récompense journalière par période de 24h', () => {
    expect(claimDaily('daily@s.whatsapp.net', 25)).toMatchObject({ success: true, balance: 25 });
    const second = claimDaily('daily@s.whatsapp.net', 25);
    expect(second.success).toBe(false);
    expect(second.hoursRemaining).toBeGreaterThan(0);
    expect(second.hoursRemaining).toBeLessThanOrEqual(24);
  });

  it('classe les utilisateurs par XP ou par solde', () => {
    addXp('top-xp@s.whatsapp.net', 500);
    adjustBalance('top-balance@s.whatsapp.net', 999);
    expect(getLeaderboard('xp')[0].jid).toBe('top-xp@s.whatsapp.net');
    expect(getLeaderboard('balance')[0].jid).toBe('top-balance@s.whatsapp.net');
  });
});

describe('groupRepository', () => {
  it('persiste la configuration d’un groupe', () => {
    const group = getOrCreateGroup('group@g.us', 'Test');
    expect(group).toMatchObject({ antiLink: false, welcomeEnabled: true, goodbyeEnabled: true });
    updateGroupSettings('group@g.us', { antiLink: true });
    expect(getGroupSettings('group@g.us').antiLink).toBe(true);
  });
});

describe('warningRepository', () => {
  it('ajoute, compte et réinitialise les avertissements par groupe', () => {
    addWarning('warn@s.whatsapp.net', 'group@g.us', 'spam');
    expect(addWarning('warn@s.whatsapp.net', 'group@g.us', 'spam')).toBe(2);
    clearWarnings('warn@s.whatsapp.net', 'group@g.us');
    expect(getWarningCount('warn@s.whatsapp.net', 'group@g.us')).toBe(0);
  });
});

describe('badgeRepository', () => {
  it('n’attribue un badge qu’une seule fois', () => {
    expect(awardBadge('badge@s.whatsapp.net', 'niveau_5')).toBe(true);
    expect(awardBadge('badge@s.whatsapp.net', 'niveau_5')).toBe(false);
    expect(getUserBadges('badge@s.whatsapp.net')).toHaveLength(1);
  });
});
