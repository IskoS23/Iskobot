/**
 * services/search/webSearch.js
 * Recherche web sans clé API requise, via l'endpoint HTML de
 * DuckDuckGo. Le parsing est volontairement tolérant (ordre des
 * attributs, entités HTML, URLs de redirection `uddg=`) pour ne pas
 * casser à chaque petit changement de balisage du fournisseur.
 *
 * Si tu obtiens une clé Google Custom Search (CSE_API_KEY + CSE_ID),
 * ajoute une fonction searchGoogle() ici suivant le même contrat
 * (retourner un tableau { title, url, snippet }) et bascule dessus.
 */

import { createScopedLogger } from '../../config/logger.js';

const log = createScopedLogger('services:search');

const ANCHOR_REGEX = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
const HREF_REGEX = /href=["']([^"']+)["']/i;
const TITLE_CLASS_REGEX = /class=["'][^"']*result__a[^"']*["']/i;
const SNIPPET_CLASS_REGEX = /class=["'][^"']*result__snippet[^"']*["']/i;
const REQUEST_TIMEOUT_MS = 10_000;

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#0?39;|&#x0?27;/gi, "'")
    .replace(/&#x2F;/gi, '/')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .trim();
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ''));
}

function extractLinks(html, classRegex) {
  const links = [];
  for (const match of html.matchAll(ANCHOR_REGEX)) {
    if (!classRegex.test(match[1])) continue;
    const href = HREF_REGEX.exec(match[1]);
    if (!href) continue;
    links.push({ url: decodeEntities(href[1]), text: stripTags(match[2]) });
  }
  return links;
}

/** DuckDuckGo enveloppe souvent les liens dans `/l/?uddg=<url encodée>`. */
function normalizeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl, 'https://duckduckgo.com');
    const uddg = parsed.searchParams.get('uddg');
    if (uddg) return uddg;
    return /^https?:\/\//.test(parsed.toString()) ? parsed.toString() : rawUrl;
  } catch {
    return rawUrl;
  }
}

/**
 * @param {string} query
 * @param {number} [limit]
 * @returns {Promise<{ title: string, url: string, snippet: string }[]>}
 */
export async function searchWeb(query, limit = 5) {
  const response = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; IskoBot/2.1)' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    log.error({ status: response.status }, 'Échec de la requête de recherche');
    throw new Error('Service de recherche momentanément indisponible.');
  }

  const html = await response.text();

  const titles = extractLinks(html, TITLE_CLASS_REGEX);
  const snippets = extractLinks(html, SNIPPET_CLASS_REGEX);

  return titles.slice(0, limit).map((result, index) => ({
    title: result.text,
    url: normalizeUrl(result.url),
    snippet: snippets[index]?.text ?? '',
  }));
}
