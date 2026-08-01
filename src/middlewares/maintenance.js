/**
 * middlewares/maintenance.js
 * Coupe tout traitement (sauf owner) quand le bot est en mode
 * maintenance — utile pendant une mise à jour ou un debug en prod.
 */

import { isOwner } from '../lib/permissions.js';

let maintenanceMode = false;

export function setMaintenanceMode(enabled) {
  maintenanceMode = enabled;
}

export function isMaintenanceMode() {
  return maintenanceMode;
}

/**
 * @param {object} ctx
 */
export function maintenanceMiddleware(ctx) {
  if (!maintenanceMode) return true;
  return isOwner(ctx.sender);
}
