/**
 * services/media/converter.js
 * Wrapper autour de fluent-ffmpeg pour les conversions audio/vidéo.
 * Travaille sur des fichiers temporaires dans settings.paths.temp,
 * que l'appelant est responsable de nettoyer après usage.
 */

import ffmpeg from 'fluent-ffmpeg';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { settings } from '../../config/settings.js';

/**
 * Convertit un buffer audio/vidéo en MP3.
 * @param {Buffer} inputBuffer
 * @returns {Promise<string>} chemin du fichier MP3 généré
 */
export async function convertToMp3(inputBuffer) {
  const inputPath = path.join(settings.paths.temp, `${randomUUID()}.input`);
  const outputPath = path.join(settings.paths.temp, `${randomUUID()}.mp3`);
  await writeFile(inputPath, inputBuffer);

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .noVideo()
      .audioCodec('libmp3lame')
      .audioBitrate('128k')
      .on('end', () => resolve(outputPath))
      .on('error', (error) => reject(new Error(`Conversion audio échouée : ${error.message}`)))
      .save(outputPath);
  });
}

/**
 * Convertit une vidéo en GIF animé (durée limitée pour éviter des
 * fichiers trop volumineux sur mobile).
 * @param {Buffer} inputBuffer
 * @param {number} [maxDurationSeconds]
 * @returns {Promise<string>} chemin du fichier GIF généré
 */
export async function convertToGif(inputBuffer, maxDurationSeconds = 10) {
  const inputPath = path.join(settings.paths.temp, `${randomUUID()}.input`);
  const outputPath = path.join(settings.paths.temp, `${randomUUID()}.gif`);
  await writeFile(inputPath, inputBuffer);

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .duration(maxDurationSeconds)
      .outputOptions(['-vf fps=10,scale=320:-1:flags=lanczos'])
      .on('end', () => resolve(outputPath))
      .on('error', (error) => reject(new Error(`Conversion GIF échouée : ${error.message}`)))
      .save(outputPath);
  });
}

/**
 * Convertit un sticker WebP (animé ou statique) en MP4 court.
 * @param {Buffer} inputBuffer
 * @returns {Promise<string>} chemin du fichier MP4 généré
 */
export async function convertWebpToMp4(inputBuffer) {
  const inputPath = path.join(settings.paths.temp, `${randomUUID()}.webp`);
  const outputPath = path.join(settings.paths.temp, `${randomUUID()}.mp4`);
  await writeFile(inputPath, inputBuffer);

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions(['-movflags faststart', '-pix_fmt yuv420p'])
      .on('end', () => resolve(outputPath))
      .on('error', (error) => reject(new Error(`Conversion vidéo échouée : ${error.message}`)))
      .save(outputPath);
  });
}
