/**
 * scripts/setup.js
 * Assistant interactif en ligne de commande pour générer le fichier
 * .env — plus simple qu'éditer un fichier texte à la main sur
 * clavier mobile (Termux). Usage : node scripts/setup.js
 */

import { createInterface } from 'node:readline/promises';
import { readFile, writeFile, access } from 'node:fs/promises';

const rl = createInterface({ input: process.stdin, output: process.stdout });

async function ask(question, fallback = '') {
  const answer = await rl.question(`${question}${fallback ? ` (${fallback})` : ''} : `);
  return answer.trim() || fallback;
}

async function main() {
  console.log('🛠️  Isko♪bot V1 — Assistant de configuration\n');

  const envExists = await access('.env').then(() => true).catch(() => false);
  let content = await readFile('.env.example', 'utf-8');

  const botName = await ask('Nom du bot', 'Isko♪bot V1');
  const prefix = await ask('Préfixe des commandes', '!');
  const ownerNumber = await ask('Ton numéro WhatsApp (format international sans +, ex: 22600000000)');
  const authMethod = await ask('Méthode de connexion (qr/pairing)', 'qr');
  const groqKey = await ask('Clé API Groq (laisser vide pour ignorer)', '');
  const openaiKey = await ask('Clé API OpenAI (laisser vide pour ignorer)', '');
  const geminiKey = await ask('Clé API Gemini (laisser vide pour ignorer)', '');

  content = content
    .replace(/BOT_NAME=.*/, `BOT_NAME=${botName}`)
    .replace(/PREFIX=.*/, `PREFIX=${prefix}`)
    .replace(/OWNER_NUMBER=.*/, `OWNER_NUMBER=${ownerNumber}`)
    .replace(/AUTH_METHOD=.*/, `AUTH_METHOD=${authMethod}`)
    .replace(/GROQ_API_KEY=.*/, `GROQ_API_KEY=${groqKey}`)
    .replace(/OPENAI_API_KEY=.*/, `OPENAI_API_KEY=${openaiKey}`)
    .replace(/GEMINI_API_KEY=.*/, `GEMINI_API_KEY=${geminiKey}`);

  if (envExists) {
    const overwrite = await ask('Un fichier .env existe déjà. L\'écraser ? (oui/non)', 'non');
    if (overwrite.toLowerCase() !== 'oui') {
      console.log('Configuration annulée.');
      rl.close();
      return;
    }
  }

  await writeFile('.env', content);
  console.log('\n✅ Fichier .env généré avec succès. Lance le bot avec : npm start');
  rl.close();
}

main().catch((error) => {
  console.error('Erreur pendant la configuration :', error);
  rl.close();
  process.exit(1);
});
