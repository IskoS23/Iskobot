/**
 * core/socket.js
 * Responsabilité unique : créer une instance de socket Baileys
 * configurée. Ne contient AUCUNE logique de reconnexion ni de
 * traitement de message — voir connection.js et handlers/.
 */

import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  Browsers,
} from '@whiskeysockets/baileys';
import { createScopedLogger } from '../config/logger.js';
import { settings } from '../config/settings.js';

const log = createScopedLogger('core:socket');

/**
 * Crée un nouveau socket Baileys prêt à être connecté.
 * @returns {Promise<{ sock: import('@whiskeysockets/baileys').WASocket, saveCreds: Function }>}
 */
export async function createSocket() {
  const { state, saveCreds } = await useMultiFileAuthState(settings.paths.sessions);
  const { version, isLatest } = await fetchLatestBaileysVersion();

  log.info({ version, isLatest }, 'Version Baileys résolue');

  const sock = makeWASocket({
    version,
    auth: state,
    logger: createScopedLogger('baileys').child({ silent: true }, { level: 'silent' }),
    browser: Browsers.macOS(settings.botName),
    printQRInTerminal: false, // géré manuellement dans connection.js pour supporter QR + pairing code
    syncFullHistory: false,
    markOnlineOnConnect: true,
  });

  return { sock, saveCreds };
}
