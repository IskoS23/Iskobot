/**
 * scripts/phonePrompt.js
 * Saisie interactive du (des) numéro(s) WhatsApp au lancement du bot.
 *
 * Les numéros saisis sont placés dans `process.env` du process courant
 * uniquement : aucun fichier n'est écrit, aucun log ne les contient et
 * aucun appel réseau n'est fait ici. Ils servent seulement à la
 * connexion/appairage WhatsApp et au contrôle des droits owner.
 */

import { createInterface } from 'node:readline/promises';
import { stdin as defaultInput, stdout as defaultOutput } from 'node:process';

export const PHONE_PATTERN = /^\d{8,15}$/;

/**
 * Normalise la saisie : accepte "+226 00 11 22 33" comme "22600112233".
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizePhone(value) {
  return String(value ?? '').replace(/[\s()+.-]/g, '');
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isValidPhone(value) {
  return PHONE_PATTERN.test(value);
}

/**
 * Affiche une valeur déjà configurée sans exposer le numéro complet.
 * @param {string} value
 * @returns {string}
 */
export function maskPhone(value) {
  const digits = sanitizePhone(value);
  if (!digits) return '';
  if (digits.length <= 4) return '•'.repeat(digits.length);
  return `${digits.slice(0, 2)}${'•'.repeat(digits.length - 4)}${digits.slice(-2)}`;
}

/**
 * La saisie n'a de sens que dans un terminal interactif.
 * `ISKO_NO_PROMPT=1`, CI et les tests permettent de la désactiver.
 *
 * @param {{input?: NodeJS.ReadStream, output?: NodeJS.WriteStream, env?: NodeJS.ProcessEnv}} [options]
 * @returns {boolean}
 */
export function shouldPrompt({
  input = defaultInput,
  output = defaultOutput,
  env = process.env,
} = {}) {
  if (env.ISKO_NO_PROMPT === '1' || env.CI === 'true' || env.NODE_ENV === 'test') {
    return false;
  }
  return Boolean(input.isTTY && output.isTTY);
}

/**
 * @param {import('node:readline/promises').ReadlinePromises} rl
 * @param {NodeJS.WriteStream} output
 * @param {string} label
 * @param {string} fallback
 * @returns {Promise<string>}
 */
async function askNumber(rl, output, label, fallback = '') {
  const hint = fallback
    ? ` (Entrée pour garder ${maskPhone(fallback)})`
    : ' (sans +, ex: 22600000000)';

  for (;;) {
    const answer = sanitizePhone(await rl.question(`${label}${hint} : `));

    if (!answer) {
      if (fallback) return fallback;
      output.write('❌ Le numéro est obligatoire.\n');
      continue;
    }

    if (isValidPhone(answer)) return answer;

    output.write('❌ Numéro invalide : 8 à 15 chiffres (format international, sans +).\n');
  }
}

/**
 * Demande le numéro owner, et le numéro du bot en mode pairing.
 * Écrit les valeurs directement dans l'objet `env` fourni (process.env
 * par défaut), sans les persister.
 *
 * @param {{input?: NodeJS.ReadStream, output?: NodeJS.WriteStream, env?: NodeJS.ProcessEnv}} [options]
 * @returns {Promise<boolean>} true si la saisie interactive a eu lieu
 */
export async function promptNumbers(options = {}) {
  const {
    input = defaultInput,
    output = defaultOutput,
    env = process.env,
  } = options;

  if (!shouldPrompt({ input, output, env })) return false;

  const rl = createInterface({ input, output });
  try {
    output.write(
      '🔐 Connexion WhatsApp — numéros gardés en mémoire uniquement ' +
      '(jamais écrits dans .env, jamais journalisés, jamais envoyés ailleurs).\n\n',
    );

    env.OWNER_NUMBER = await askNumber(rl, output, 'Ton numéro WhatsApp (owner)', env.OWNER_NUMBER || '');

    if ((env.AUTH_METHOD || 'qr') === 'pairing') {
      env.BOT_NUMBER = await askNumber(rl, output, 'Numéro dédié au bot à lier', env.BOT_NUMBER || '');
    }
  } finally {
    rl.close();
  }

  return true;
}
