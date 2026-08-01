/**
 * services/ai/index.js
 * Point d'entrée unique pour l'IA conversationnelle. Sélectionne un
 * provider actif selon les clés API configurées et expose une seule
 * fonction `askAi` — les commandes n'ont jamais à savoir quel
 * provider est utilisé en coulisses.
 */

import { enabledAiProviders } from '../../config/env.js';
import { askOpenAi } from './openai.js';
import { askGemini } from './gemini.js';
import { askGroq } from './groq.js';

const providers = {
  groq: askGroq, // premier choix : rapide et gratuit dans une bonne mesure
  openai: askOpenAi,
  gemini: askGemini,
};

/**
 * @param {string} prompt
 * @param {{ provider?: 'groq'|'openai'|'gemini' }} [options]
 * @returns {Promise<string>}
 */
export async function askAi(prompt, options = {}) {
  const requested = options.provider;
  const providerName = requested && enabledAiProviders[requested]
    ? requested
    : Object.keys(providers).find((name) => enabledAiProviders[name]);

  if (!providerName) {
    throw new Error('Aucun provider IA configuré. Ajoute une clé API dans .env (GROQ_API_KEY, OPENAI_API_KEY ou GEMINI_API_KEY).');
  }

  return providers[providerName](prompt);
}
