/**
 * core/connection.js
 * Responsabilité unique : gérer le cycle de vie de la connexion
 * (QR / pairing code, coupures, reconnexion automatique avec backoff).
 * Ne connaît rien du traitement des messages.
 */

import { DisconnectReason } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import { Boom } from '@hapi/boom';
import { createScopedLogger } from '../config/logger.js';
import { settings } from '../config/settings.js';

const log = createScopedLogger('core:connection');

const MAX_RECONNECT_DELAY_MS = 30_000;
let reconnectAttempts = 0;

/**
 * Attache les écouteurs de connexion à un socket et déclenche
 * automatiquement une reconnexion en cas de coupure récupérable.
 *
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {() => Promise<void>} restart - fonction qui recrée un socket et rappelle bindConnection
 */
export function bindConnectionEvents(sock, restart) {
  let pairingRequested = false;

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Le code d'appairage doit être demandé une fois le socket en phase
    // "connecting" : l'appeler juste après createSocket peut échouer.
    if (connection === 'connecting' && settings.authMethod === 'pairing' && !pairingRequested) {
      pairingRequested = true;
      try {
        await requestPairingCode(sock);
      } catch (error) {
        log.error({ error }, 'Impossible de demander le code d\'appairage');
      }
    }

    if (qr && settings.authMethod === 'qr') {
      log.info('Scanne ce QR code avec WhatsApp (Appareils liés > Lier un appareil)');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      reconnectAttempts = 0;
      log.info('Connexion établie avec succès ✅');
    }

    if (connection === 'close') {
      const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      if (loggedOut) {
        log.error('Session déconnectée (logout). Supprime le dossier sessions/ et relance pour rescanner.');
        process.exit(1);
      }

      reconnectAttempts += 1;
      const delay = Math.min(1000 * 2 ** reconnectAttempts, MAX_RECONNECT_DELAY_MS);
      log.warn({ statusCode, delay }, `Connexion perdue, nouvelle tentative dans ${delay}ms`);

      setTimeout(restart, delay);
    }
  });
}

/**
 * Demande un code d'appairage (alternative au QR, pratique sur Termux
 * quand scanner un QR dans le terminal est peu lisible).
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 */
export async function requestPairingCode(sock) {
  if (sock.authState?.creds?.registered) return;

  // Le pairing lie le numéro du BOT, pas celui du propriétaire.
  // Pour garder la compatibilité avec les anciennes configs, on replie
  // sur OWNER_NUMBER si BOT_NUMBER n'est pas renseigné.
  const phoneNumber = settings.botNumber || settings.ownerNumber;
  const code = await sock.requestPairingCode(phoneNumber);

  // Le code est affiché directement dans le terminal : c'est lui que
  // l'utilisateur doit recevoir et saisir sur son téléphone. On ne le
  // remet pas dans les logs (il n'est utile que pendant l'appairage).
  process.stdout.write(
    `\n🔑 Code d'appairage : ${code}\n` +
    '   WhatsApp → ⋮ → Appareils liés → Lier avec un numéro → saisis ce code.\n\n',
  );
  log.info('Code d\'appairage affiché dans le terminal — en attente de la saisie sur le téléphone');
}
