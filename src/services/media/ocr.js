/**
 * services/media/ocr.js
 * Extraction de texte depuis une image via tesseract.js. Choisi plutôt
 * qu'un binding natif type node-tesseract-ocr car tesseract.js est
 * pur JS/WASM — aucune dépendance système à compiler sur Termux/ARM.
 */

import { createWorker } from 'tesseract.js';
import { createScopedLogger } from '../../config/logger.js';

const log = createScopedLogger('services:ocr');

/**
 * @param {Buffer} imageBuffer
 * @param {string} [lang] - code langue tesseract (ex: 'fra', 'eng', 'fra+eng')
 * @returns {Promise<string>}
 */
export async function extractText(imageBuffer, lang = 'fra+eng') {
  const worker = await createWorker(lang);
  try {
    const { data } = await worker.recognize(imageBuffer);
    return data.text.trim();
  } catch (error) {
    log.error({ error }, 'Échec de la reconnaissance OCR');
    throw new Error('Impossible d\'extraire le texte de cette image.');
  } finally {
    await worker.terminate();
  }
}
