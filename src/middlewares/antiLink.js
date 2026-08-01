/**
 * middlewares/antiLink.js
 * Supprime les messages contenant un lien dans les groupes où
 * l'anti-lien est activé, sauf pour les admins et l'owner.
 */

import { settings } from '../config/settings.js';
import { isOwner, isGroupAdmin } from '../lib/permissions.js';
import { getGroupSettings } from '../database/repositories/groupRepository.js';
import { t } from '../lib/i18n.js';

const LINK_REGEX = /(https?:\/\/|chat\.whatsapp\.com\/|wa\.me\/)/i;

/**
 * @param {object} ctx
 */
export async function antiLinkMiddleware(ctx) {
  if (!settings.moderation.antiLink.enabled) return true;
  if (!ctx.isGroup || !ctx.text) return true;
  if (!LINK_REGEX.test(ctx.text)) return true;
  if (isOwner(ctx.sender)) return true;

  const groupConfig = getGroupSettings(ctx.from);
  if (!groupConfig?.antiLink) return true;

  if (await isGroupAdmin(ctx.sock, ctx.from, ctx.sender)) return true;

  try {
    await ctx.sock.sendMessage(ctx.from, { delete: ctx.raw.key });
    await ctx.sock.sendMessage(ctx.from, {
      text: t('events.antilink_deleted'),
      mentions: [ctx.sender],
    });
  } catch {
    // Le bot n'est peut-être pas admin du groupe et ne peut pas supprimer — on ignore silencieusement.
  }

  return false;
}
