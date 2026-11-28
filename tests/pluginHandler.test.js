/**
 * tests/pluginHandler.test.js
 * Charge de vrais fichiers temporaires pour valider le contrat des plugins
 * et l'isolement des erreurs au chargement.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { loadPlugins } = await import('../src/handlers/pluginHandler.js');

let pluginsDir;

beforeAll(() => {
  pluginsDir = mkdtempSync(join(tmpdir(), 'iskobot-plugins-'));
  writeFileSync(
    join(pluginsDir, 'hello.js'),
    "export default { name: 'hello', aliases: ['hi'], execute() { return 'ok'; } };\n",
  );
  writeFileSync(join(pluginsDir, 'invalide.js'), "export default { name: 'invalide' };\n");
  writeFileSync(join(pluginsDir, 'casse.js'), 'export default = ;\n');
});

afterAll(() => {
  rmSync(pluginsDir, { recursive: true, force: true });
});

describe('loadPlugins', () => {
  it('enregistre un plugin valide avec ses alias et un catégorie par défaut', async () => {
    const registry = await loadPlugins(pluginsDir);
    expect(registry.get('hello')?.execute()).toBe('ok');
    expect(registry.get('hi')).toBe(registry.get('hello'));
    expect(registry.get('hello').category).toBe('plugins');
  });

  it('ignore les plugins invalides et ceux qui échouent au chargement', async () => {
    const registry = await loadPlugins(pluginsDir);
    expect(registry.has('invalide')).toBe(false);
    expect(registry.has('casse')).toBe(false);
  });

  it('retourne un registre vide si le dossier est absent', async () => {
    const registry = await loadPlugins(join(pluginsDir, 'inexistant'));
    expect(registry.size).toBe(0);
  });
});
