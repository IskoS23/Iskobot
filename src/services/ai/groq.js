/**
 * services/ai/groq.js
 * Wrapper minimal autour de l'API Groq (compatible OpenAI). Isole
 * tous les détails d'implémentation (endpoint, format de requête)
 * loin des commandes.
 */

import { env } from '../../config/env.js';

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * @param {string} prompt
 * @returns {Promise<string>}
 */
export async function askGroq(prompt) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Erreur API Groq (${response.status})`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? 'Pas de réponse générée.';
}
