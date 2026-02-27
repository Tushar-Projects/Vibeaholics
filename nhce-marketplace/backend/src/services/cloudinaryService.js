// src/services/cloudinaryService.js
const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a memory buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder  e.g. 'nhce-products' or 'nhce-ids'
 * @returns {Promise<string>} secure URL
 */
const uploadBuffer = (buffer, folder = 'nhce') => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (err, result) => {
                if (err) reject(err);
                else resolve(result.secure_url);
            }
        ).end(buffer);
    });
};

module.exports = { uploadBuffer };
