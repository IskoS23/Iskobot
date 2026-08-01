/**
 * services/ai/openai.js
 */

import { env } from '../../config/env.js';

const ENDPOINT = 'https://api.openai.com/v1/chat/completions';

/**
 * @param {string} prompt
 * @returns {Promise<string>}
 */
export async function askOpenAi(prompt) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Erreur API OpenAI (${response.status})`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? 'Pas de réponse générée.';
}
