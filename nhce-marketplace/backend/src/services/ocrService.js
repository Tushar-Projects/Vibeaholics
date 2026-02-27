// backend/src/services/ocrService.js
// Phase 2 — OCR.space integration for NHCE ID card verification

const axios = require('axios');
const FormData = require('form-data');

const OCR_API_URL = 'https://api.ocr.space/parse/image';
const COLLEGE_IDENTIFIER = 'new horizon college'; // Must appear in OCR text

/**
 * Sends an image buffer to OCR.space and returns the extracted text.
 * Throws a descriptive Error on OCR failure or API errors.
 *
 * @param {Buffer} imageBuffer  - File buffer from multer memoryStorage
 * @param {string} mimeType     - e.g. 'image/jpeg' or 'image/png'
 * @returns {Promise<string>}   - Raw extracted text (all parsed results joined)
 */
const extractTextFromBuffer = async (imageBuffer, mimeType = 'image/jpeg') => {
    const form = new FormData();
    form.append('file', imageBuffer, {
        filename: 'nhce_id.jpg',
        contentType: mimeType,
    });
    form.append('isOverlayRequired', 'false');
    form.append('detectOrientation', 'true');
    form.append('scale', 'true');
    form.append('OCREngine', '2'); // Engine 2 is more accurate for printed text
    form.append('apikey', process.env.OCR_SPACE_API_KEY);
    form.append('language', 'eng');

    let response;
    try {
        response = await axios.post(OCR_API_URL, form, {
            headers: form.getHeaders(),
            timeout: 20000, // 20s — OCR can be slow on first hit
        });
    } catch (err) {
        throw new Error(`OCR.space network error: ${err.message}`);
    }

    const { IsErroredOnProcessing, ErrorMessage, ParsedResults } = response.data;

    if (IsErroredOnProcessing) {
        const msg = Array.isArray(ErrorMessage) ? ErrorMessage.join(', ') : ErrorMessage;
        throw new Error(`OCR processing failed: ${msg}`);
    }

    if (!ParsedResults || ParsedResults.length === 0) {
        throw new Error('OCR returned no results. Try a clearer image.');
    }

    const fullText = ParsedResults.map((r) => r.ParsedText || '').join(' ');
    return fullText;
};

/**
 * Verifies the extracted OCR text contains the NHCE college identifier.
 * Returns { isValid, extractedText }.
 *
 * @param {Buffer} imageBuffer
 * @param {string} mimeType
 * @returns {Promise<{ isValid: boolean, extractedText: string }>}
 */
const verifyNHCEId = async (imageBuffer, mimeType) => {
    const extractedText = await extractTextFromBuffer(imageBuffer, mimeType);
    const isValid = extractedText.toLowerCase().includes(COLLEGE_IDENTIFIER);
    return { isValid, extractedText };
};

module.exports = { verifyNHCEId, extractTextFromBuffer };
