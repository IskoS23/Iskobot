/**
 * handlers/commandHandler.js
 * Responsabilité unique : trouver la commande correspondant au nom
 * demandé, vérifier ses restrictions propres (owner/admin/group only),
 * puis l'exécuter en isolant les erreurs pour qu'un crash de commande
 * ne fasse jamais tomber le bot entier.
 */

import { loadCommands } from '../lib/commandLoader.js';
import { loadPlugins } from './pluginHandler.js';
import { createScopedLogger } from '../config/logger.js';
import { isOwner, isGroupAdmin } from '../lib/permissions.js';
import { t } from '../lib/i18n.js';

const log = createScopedLogger('handlers:command');

/** @type {Map<string, object> | null} */
let commandRegistry = null;

export async function initCommandRegistry() {
  const commands = await loadCommands();
  const plugins = await loadPlugins();

  // Les commandes natives gardent la priorité en cas de collision de nom :
  // un plugin ne peut pas détourner !kick ou !menu.
  for (const [name, plugin] of plugins) {
    if (!commands.has(name)) commands.set(name, plugin);
  }

  commandRegistry = commands;
  return commandRegistry;
}

/**
 * @param {object} ctx
 * @param {string} commandName
 * @param {string[]} args
 */
export async function dispatchCommand(ctx, commandName, args) {
  if (!commandRegistry) await initCommandRegistry();

  const command = commandRegistry.get(commandName);
  if (!command) return; // commande inconnue : on ignore silencieusement, pas d'erreur bruyante

  if (command.groupOnly && !ctx.isGroup) {
    await ctx.sock.sendMessage(ctx.from, { text: t('common.group_only') });
    return;
  }

  if (command.ownerOnly && !isOwner(ctx.sender)) {
    await ctx.sock.sendMessage(ctx.from, { text: t('common.owner_only') });
    return;
  }

  if (command.adminOnly && ctx.isGroup && !(await isGroupAdmin(ctx.sock, ctx.from, ctx.sender))) {
    await ctx.sock.sendMessage(ctx.from, { text: t('common.admin_only') });
    return;
  }

  try {
    await command.execute(ctx, args);
  } catch (error) {
    log.error({ error, commandName }, 'Erreur pendant l\'exécution de la commande');
    await ctx.sock.sendMessage(ctx.from, { text: t('common.error_generic') });
  }
}

/** Exposé pour les commandes type "menu" qui listent les commandes disponibles */
export function getCommandRegistry() {
  return commandRegistry;
}
