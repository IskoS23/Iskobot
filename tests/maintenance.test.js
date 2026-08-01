/**
 * tests/maintenance.test.js
 */

import { describe, it, expect, afterEach } from 'vitest';
import { maintenanceMiddleware, setMaintenanceMode, isMaintenanceMode } from '../src/middlewares/maintenance.js';

describe('maintenanceMiddleware', () => {
  afterEach(() => {
    setMaintenanceMode(false); // ne pas laisser fuiter l'état entre les tests
  });

  it('est désactivé par défaut', () => {
    expect(isMaintenanceMode()).toBe(false);
  });

  it('laisse passer tout le monde quand le mode est désactivé', () => {
    expect(maintenanceMiddleware({ sender: 'user@s.whatsapp.net' })).toBe(true);
  });

  it('bloque un utilisateur normal une fois le mode activé', () => {
    setMaintenanceMode(true);
    expect(maintenanceMiddleware({ sender: 'user@s.whatsapp.net' })).toBe(false);
  });

  it('laisse toujours passer l\'owner, même en maintenance', () => {
    setMaintenanceMode(true);
    expect(maintenanceMiddleware({ sender: '22600000000@s.whatsapp.net' })).toBe(true);
  });
});
