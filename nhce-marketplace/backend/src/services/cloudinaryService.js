// backend/src/services/cloudinaryService.js
// Phase 3 — Cloudinary image upload service

const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a multer memory-buffer to Cloudinary.
 * @param {Buffer} fileBuffer   - Buffer from multer memoryStorage
 * @param {string} folder       - Cloudinary folder (default: 'nhce-products')
 * @returns {Promise<string>}   - secure_url of the uploaded image
 */
const uploadImage = (fileBuffer, folder = 'nhce-products') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
                transformation: [
                    { width: 900, height: 700, crop: 'limit', quality: 'auto:good' },
                    { fetch_format: 'auto' }, // serve WebP to modern browsers
                ],
            },
            (err, result) => {
                if (err) return reject(new Error(`Cloudinary upload failed: ${err.message}`));
                resolve(result.secure_url);
            }
        );
        stream.end(fileBuffer);
    });
};

module.exports = { uploadImage };
