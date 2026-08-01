/**
 * services/downloader/ytdlp.js
 * Wrapper unique autour du binaire yt-dlp pour TOUTES les plateformes
 * supportées (YouTube, TikTok, Instagram, Facebook). Un seul point de
 * maintenance au lieu de 4 libs npm séparées qui cassent chacune à
 * leur rythme quand les plateformes changent leur API.
 *
 * Prérequis système : yt-dlp installé (voir scripts/install-*).
 */

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { settings } from '../../config/settings.js';
import { createScopedLogger } from '../../config/logger.js';

const log = createScopedLogger('services:downloader');

/**
 * Télécharge un média depuis une URL supportée par yt-dlp.
 * @param {string} url
 * @param {{ audioOnly?: boolean }} [options]
 * @returns {Promise<string>} chemin du fichier téléchargé
 */
export function downloadMedia(url, options = {}) {
  return new Promise((resolve, reject) => {
    const outputTemplate = path.join(settings.paths.temp, `${randomUUID()}.%(ext)s`);

    const args = [
      url,
      '-o', outputTemplate,
      '--max-filesize', `${settings.maxMediaSizeMb}M`,
      '--no-playlist',
      '--print', 'after_move:filepath',
    ];

    if (options.audioOnly) {
      args.push('-x', '--audio-format', 'mp3');
    }

    const proc = spawn('yt-dlp', args);

    let outputPath = '';
    let stderr = '';

    proc.stdout.on('data', (chunk) => {
      outputPath += chunk.toString();
    });

    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        log.error({ code, stderr }, 'Échec du téléchargement yt-dlp');
        reject(new Error('Téléchargement échoué : lien invalide, contenu privé, ou trop volumineux.'));
        return;
      }
      resolve(outputPath.trim());
    });

    proc.on('error', (error) => {
      reject(new Error(`yt-dlp introuvable — installe-le via scripts/install-*.sh (${error.message})`));
    });
  });
}

/**
 * Raccourci pour un téléchargement audio-only (MP3).
 * @param {string} url
 * @returns {Promise<string>}
 */
export function downloadAudio(url) {
  return downloadMedia(url, { audioOnly: true });
}
