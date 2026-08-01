/**
 * constants/badges.js
 * Catalogue centralisé des badges disponibles. Le libellé affiché
 * n'est plus stocké ici mais résolu via i18n (clé badges.<key>) pour
 * rester traduisible — ajouter un badge se fait uniquement ici.
 */

export const BADGE_CATALOG = [
  { key: 'niveau_5', minLevel: 5 },
  { key: 'niveau_10', minLevel: 10 },
  { key: 'niveau_25', minLevel: 25 },
  { key: 'niveau_50', minLevel: 50 },
];
