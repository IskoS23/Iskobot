/**
 * tests/badgeAwarder.test.js
 * Le repository badges (qui touche la vraie base SQLite) est mocké
 * ici : ces tests vérifient uniquement la logique de sélection des
 * badges à attribuer selon le niveau, pas la persistance.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const awardBadgeMock = vi.fn();

vi.mock('../src/database/repositories/badgeRepository.js', () => ({
  awardBadge: (...args) => awardBadgeMock(...args),
}));

const { checkAndAwardLevelBadges } = await import('../src/lib/badgeAwarder.js');

describe('checkAndAwardLevelBadges', () => {
  beforeEach(() => {
    awardBadgeMock.mockReset();
  });

  it('n\'attribue aucun badge sous le niveau 5', () => {
    awardBadgeMock.mockReturnValue(true);
    const result = checkAndAwardLevelBadges('user@s.whatsapp.net', 3);
    expect(result).toEqual([]);
    expect(awardBadgeMock).not.toHaveBeenCalled();
  });

  it('attribue uniquement le badge niveau 5 à un utilisateur niveau 7', () => {
    awardBadgeMock.mockImplementation((jid, key) => key === 'niveau_5');
    const result = checkAndAwardLevelBadges('user@s.whatsapp.net', 7);
    expect(result).toHaveLength(1);
    expect(awardBadgeMock).toHaveBeenCalledWith('user@s.whatsapp.net', 'niveau_5');
  });

  it('n\'inclut pas un badge déjà possédé (awardBadge retourne false)', () => {
    awardBadgeMock.mockReturnValue(false); // simule "déjà attribué"
    const result = checkAndAwardLevelBadges('user@s.whatsapp.net', 10);
    expect(result).toEqual([]);
  });

  it('attribue plusieurs badges d\'un coup si le niveau les dépasse tous', () => {
    awardBadgeMock.mockReturnValue(true);
    const result = checkAndAwardLevelBadges('user@s.whatsapp.net', 60);
    expect(result).toHaveLength(4); // niveau_5, 10, 25, 50
  });
});
