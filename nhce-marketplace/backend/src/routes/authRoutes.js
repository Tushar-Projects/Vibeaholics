// src/routes/authRoutes.js
const router = require('express').Router();
const { register, login, verifyId } = require('../controllers/authController');
const { upload } = require('../middleware/upload');
const { rateLimiter } = require('../middleware/rateLimiter');

router.post('/register', register);
router.post('/login', login);
// Accepts a multipart/form-data image for OCR verification
router.post('/verify-id', upload.single('idImage'), verifyId);

module.exports = router;
