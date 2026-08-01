/**
 * lib/i18n.js
 * Chargement des fichiers de traduction (src/locales/*.json) et
 * fonction `t(key, params)` utilisée par toutes les commandes au lieu
 * de chaînes en dur. Ajouter une langue = ajouter un fichier JSON
 * dans locales/ avec les mêmes clés, aucune autre modification requise.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { settings } from '../config/settings.js';
import { createScopedLogger } from '../config/logger.js';

const log = createScopedLogger('lib:i18n');
const LOCALES_DIR = path.resolve(process.cwd(), 'src/locales');

const cache = new Map();

function loadLocale(lang) {
  if (cache.has(lang)) return cache.get(lang);

  try {
    const raw = readFileSync(path.join(LOCALES_DIR, `${lang}.json`), 'utf-8');
    const parsed = JSON.parse(raw);
    cache.set(lang, parsed);
    return parsed;
  } catch (error) {
    log.error({ error, lang }, 'Impossible de charger la locale, repli sur le français');
    if (lang !== 'fr') return loadLocale('fr');
    throw error;
  }
}

/**
 * Récupère une valeur imbriquée via un chemin en points ("tools.ping.pong").
 */
function resolveKey(obj, dottedKey) {
  return dottedKey.split('.').reduce((acc, part) => acc?.[part], obj);
}

/**
 * Remplace les {{placeholders}} d'un template par les valeurs fournies.
 */
function interpolate(template, params) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => (params[key] !== undefined ? String(params[key]) : `{{${key}}}`));
}

/**
 * @param {string} key - ex: "tools.ping.pong"
 * @param {Record<string, string|number>} [params]
 * @param {string} [lang] - par défaut settings.defaultLang
 * @returns {string}
 */
export function t(key, params = {}, lang = settings.defaultLang) {
  const locale = loadLocale(lang);
  const value = resolveKey(locale, key);

  if (Array.isArray(value)) return value;

  if (typeof value !== 'string') {
    log.warn({ key, lang }, 'Clé de traduction introuvable');
    return key;
  }

  return interpolate(value, params);
}
