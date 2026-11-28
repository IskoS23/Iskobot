/**
 * Configuration ESLint 9 (flat config).
 * volontairement légère : pas de plugin tiers, juste les règles de base
 * et la déclaration des globals Node.js utilisés par le projet.
 */

const nodeGlobals = {
  process: 'readonly',
  console: 'readonly',
  Buffer: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  setImmediate: 'readonly',
  clearImmediate: 'readonly',
  URL: 'readonly',
  URLSearchParams: 'readonly',
  fetch: 'readonly',
  AbortSignal: 'readonly',
  AbortController: 'readonly',
  TextEncoder: 'readonly',
  TextDecoder: 'readonly',
};

export default [
  {
    ignores: [
      'node_modules/**',
      'sessions/**',
      'database/**',
      'temp/**',
      'logs/**',
      'media/**',
      'coverage/**',
    ],
  },
  {
    files: ['src/**/*.js', 'scripts/**/*.js', 'tests/**/*.js', 'index.js', '*.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: nodeGlobals,
    },
    rules: {
      'no-undef': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-constant-condition': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
];
