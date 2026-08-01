/**
 * tests/setup.js
 * Chargé automatiquement par vitest avant les fichiers de test
 * (voir vitest.config.js). Fournit les variables d'environnement
 * obligatoires (OWNER_NUMBER n'a pas de valeur par défaut dans
 * config/env.js) pour que les modules importés dans les tests ne
 * fassent pas planter la validation envalid.
 */

process.env.OWNER_NUMBER ??= '22600000000';
process.env.NODE_ENV ??= 'test';
