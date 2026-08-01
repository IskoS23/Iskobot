/**
 * services/search/webSearch.js
 * Recherche web sans clé API requise, via l'endpoint HTML de
 * DuckDuckGo. Google bloque agressivement le scraping non
 * authentifié et exige une clé Google Custom Search API payante
 * au-delà d'un quota gratuit très bas — DuckDuckGo évite cette
 * dépendance et fonctionne "out of the box".
 *
 * Si tu obtiens une clé Google Custom Search (CSE_API_KEY + CSE_ID),
 * ajoute une fonction searchGoogle() ici suivant le même contrat
 * (retourner un tableau { title, url, snippet }) et bascule dessus.
 */

import { createScopedLogger } from '../../config/logger.js';

const log = createScopedLogger('services:search');

const RESULT_REGEX = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g;
const SNIPPET_REGEX = /<a[^>]*class="result__snippet"[^>]*>(.*?)<\/a>/g;

function stripTags(html) {
  return html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
}

/**
 * @param {string} query
 * @param {number} [limit]
 * @returns {Promise<{ title: string, url: string, snippet: string }[]>}
 */
export async function searchWeb(query, limit = 5) {
  const response = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; IskoBot/2.0)' },
  });

  if (!response.ok) {
    log.error({ status: response.status }, 'Échec de la requête de recherche');
    throw new Error('Service de recherche momentanément indisponible.');
  }

  const html = await response.text();

  const titles = [...html.matchAll(RESULT_REGEX)].map((m) => ({ url: m[1], title: stripTags(m[2]) }));
  const snippets = [...html.matchAll(SNIPPET_REGEX)].map((m) => stripTags(m[1]));

  return titles.slice(0, limit).map((t, i) => ({
    title: t.title,
    url: t.url,
    snippet: snippets[i] ?? '',
  }));
}
