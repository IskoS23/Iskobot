/**
 * core/client.js
 * Façade publique du bot. Le reste du code (handlers, commandes,
 * services) importe UNIQUEMENT ce module pour interagir avec WhatsApp
 * — jamais socket.js ou connection.js directement. Ça permet de
 * changer d'implémentation (ex: migrer de Baileys à autre chose)
 * sans toucher au reste du projet.
 */

import { createSocket } from './socket.js';
import { bindConnectionEvents, requestPairingCode } from './connection.js';
import { registerMessageHandler } from '../handlers/messageHandler.js';
import { registerEventHandlers } from '../handlers/eventHandler.js';
import { createScopedLogger } from '../config/logger.js';
import { settings } from '../config/settings.js';

const log = createScopedLogger('core:client');

class BotClient {
  /** @type {import('@whiskeysockets/baileys').WASocket | null} */
  sock = null;

  async start() {
    const { sock, saveCreds } = await createSocket();
    this.sock = sock;

    sock.ev.on('creds.update', saveCreds);
    bindConnectionEvents(sock, () => this.start());

    if (settings.authMethod === 'pairing') {
      await requestPairingCode(sock);
    }

    registerMessageHandler(sock);
    registerEventHandlers(sock);

    log.info(`${settings.botName} démarré (préfixe: "${settings.prefix}")`);
    return sock;
  }

  /**
   * Envoie un message texte simple à un JID donné.
   * Utilisé par les commandes plutôt que d'appeler sock.sendMessage directement,
   * pour centraliser un futur ajout (ex: rate limiting global d'envoi).
   * @param {string} jid
   * @param {string} text
   * @param {object} [options]
   */
  async sendText(jid, text, options = {}) {
    if (!this.sock) throw new Error('Le socket n\'est pas encore initialisé');
    return this.sock.sendMessage(jid, { text, ...options });
  }
}

export const bot = new BotClient();
