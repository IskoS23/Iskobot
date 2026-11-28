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
  console.log('🛠️  Isko♪bot — Assistant de configuration\n');

  const envExists = await access('.env').then(() => true).catch(() => false);
  let content = await readFile('.env.example', 'utf-8');

  const botName = await ask('Nom du bot', 'Isko♪bot');
  const prefix = await ask('Préfixe des commandes', '!');
  const ownerNumber = await ask('Ton numéro WhatsApp personnel / owner (sans +, ex: 22600000000)');
  const authMethod = await ask('Méthode de connexion (qr/pairing)', 'qr');
  const botNumber = authMethod === 'pairing'
    ? await ask('Numéro dédié au bot à lier (sans +, ex: 22600000001)')
    : '';

  content = content
    .replace(/BOT_NAME=.*/, `BOT_NAME=${botName}`)
    .replace(/PREFIX=.*/, `PREFIX=${prefix}`)
    .replace(/OWNER_NUMBER=.*/, `OWNER_NUMBER=${ownerNumber}`)
    .replace(/BOT_NUMBER=.*/, `BOT_NUMBER=${botNumber}`)
    .replace(/AUTH_METHOD=.*/, `AUTH_METHOD=${authMethod}`);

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
