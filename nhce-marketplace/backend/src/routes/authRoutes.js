// backend/src/routes/authRoutes.js
// Phase 2 — Auth routes: register (with ID card upload) + login

const router = require('express').Router();
const { register, login } = require('../controllers/authController');
const { upload } = require('../middleware/upload');

// POST /api/auth/register
// Accepts multipart/form-data with fields: name, email, password, dept, phone(optional)
// + file field 'idCard' (image of NHCE ID)
router.post('/register', upload.single('idCard'), register);

// POST /api/auth/login
// Accepts JSON: { email, password }
router.post('/login', login);

module.exports = router;
