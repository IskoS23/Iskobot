/**
 * lib/targetResolver.js
 * Résout le JID cible d'une commande de modération : soit la personne
 * dont le message est cité, soit la première mention dans le texte.
 * Centralisé pour éviter de dupliquer cette logique dans chaque commande admin.
 */

/**
 * @param {object} ctx
 * @returns {string|null}
 */
export function resolveTarget(ctx) {
  const quotedParticipant = ctx.raw.message?.extendedTextMessage?.contextInfo?.participant;
  if (quotedParticipant) return quotedParticipant;

  const mentioned = ctx.raw.message?.extendedTextMessage?.contextInfo?.mentionedJid;
  if (mentioned?.length > 0) return mentioned[0];

  return null;
}
