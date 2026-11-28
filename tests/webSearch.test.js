/**
 * tests/webSearch.test.js
 * Le parsing DuckDuckGo est testé avec un HTML contrôlé (ordre des
 * attributs, entités, redirections uddg) sans appel réseau réel.
 */

import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest';

const { searchWeb } = await import('../src/services/search/webSearch.js');

const fetchMock = vi.fn();

const HTML = `
  <a class="result__a" href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2Fa&amp;rut=xyz">Exemple &amp; titre</a>
  <a class="result__snippet" href="#">Un extrait avec &#39;apostrophe&#39;</a>
  <a href="https://direct.example.org/b" class="result__a">Direct</a>
  <a class="result__snippet" href="#">Second extrait</a>
`;

vi.stubGlobal('fetch', fetchMock);

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ ok: true, text: async () => HTML });
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('searchWeb', () => {
  it('décode les entités et les URLs de redirection DuckDuckGo', async () => {
    const results = await searchWeb('test', 5);

    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      title: 'Exemple & titre',
      url: 'https://example.com/a',
      snippet: "Un extrait avec 'apostrophe'",
    });
  });

  it('accepte un href placé avant l’attribut class', async () => {
    const results = await searchWeb('test', 5);
    expect(results[1]).toEqual({
      title: 'Direct',
      url: 'https://direct.example.org/b',
      snippet: 'Second extrait',
    });
  });

  it('respecte la limite demandée', async () => {
    expect(await searchWeb('test', 1)).toHaveLength(1);
  });

  it('retourne une liste vide si aucun résultat n’est présent', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, text: async () => '<html></html>' });
    expect(await searchWeb('test')).toEqual([]);
  });

  it('lève une erreur si le service répond avec un statut d’erreur', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 503 });
    await expect(searchWeb('test')).rejects.toThrow('Service de recherche momentanément indisponible.');
  });
});
