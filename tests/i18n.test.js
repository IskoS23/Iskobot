/**
 * tests/i18n.test.js
 */

import { describe, it, expect } from 'vitest';
import { t } from '../src/lib/i18n.js';

describe('i18n', () => {
  it('résout une clé simple sans paramètre', () => {
    expect(t('common.error_generic')).toBe('❌ Une erreur est survenue pendant l\'exécution de cette commande.');
  });

  it('interpole les placeholders {{var}}', () => {
    expect(t('tools.ping.pong', { latency: 42 })).toBe('🏓 Pong ! Latence : 42ms');
  });

  it('retourne un tableau brut sans interpolation quand la valeur est un tableau', () => {
    const answers = t('games.8ball.answers');
    expect(Array.isArray(answers)).toBe(true);
    expect(answers.length).toBeGreaterThan(0);
  });

  it('bascule correctement vers la langue anglaise', () => {
    expect(t('tools.ping.pong', { latency: 10 }, 'en')).toBe('🏓 Pong! Latency: 10ms');
  });

  it('retourne la clé elle-même si introuvable, sans lever d\'exception', () => {
    expect(t('inexistant.cle.qui.nexiste.pas')).toBe('inexistant.cle.qui.nexiste.pas');
  });

  it('laisse un placeholder non fourni tel quel plutôt que de planter', () => {
    expect(t('tools.ping.pong')).toBe('🏓 Pong ! Latence : {{latency}}ms');
  });
});
