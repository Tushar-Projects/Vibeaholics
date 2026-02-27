// src/services/ocrService.js
const axios = require('axios');
const FormData = require('form-data');

/**
 * Sends an image buffer to OCR.space and returns extracted text.
 * @param {Buffer} imageBuffer
 * @returns {Promise<string>}
 */
const extractTextFromImage = async (imageBuffer) => {
    const form = new FormData();
    form.append('file', imageBuffer, { filename: 'id.jpg', contentType: 'image/jpeg' });
    form.append('isOverlayRequired', 'false');
    form.append('apikey', process.env.OCR_SPACE_API_KEY);
    form.append('language', 'eng');

    const response = await axios.post('https://api.ocr.space/parse/image', form, {
        headers: form.getHeaders(),
    });

    const { ParsedResults, IsErroredOnProcessing, ErrorMessage } = response.data;

    if (IsErroredOnProcessing) {
        throw new Error(`OCR Error: ${ErrorMessage}`);
    }

    const text = ParsedResults.map((r) => r.ParsedText).join(' ');
    return text;
};

module.exports = { extractTextFromImage };
