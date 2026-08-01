/**
 * services/media/sticker.js
 * Conversion image -> sticker WebP au format attendu par WhatsApp,
 * via sharp (plus rapide et mieux maintenu que Jimp).
 */

import sharp from 'sharp';

/**
 * @param {Buffer} imageBuffer
 * @returns {Promise<Buffer>} buffer WebP prêt à être envoyé comme sticker
 */
export async function imageToSticker(imageBuffer) {
  return sharp(imageBuffer)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 80 })
    .toBuffer();
}
