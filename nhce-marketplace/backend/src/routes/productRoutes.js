// backend/src/routes/productRoutes.js
// Phase 3 — Product routes

const router = require('express').Router();
const {
    getProducts,
    getProductById,
    createProduct,
    deleteProduct,
} = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// ── Public ────────────────────────────────────────────────────────────────────
// GET /api/products?dept=CSE&page=1&limit=20&sort=trend
router.get('/', getProducts);

// GET /api/products/:id
router.get('/:id', getProductById);

// ── Protected (JWT required) ──────────────────────────────────────────────────
// POST /api/products  — multipart/form-data, field 'images' (up to 5 files)
router.post('/', authenticate, upload.array('images', 5), createProduct);

// DELETE /api/products/:id
router.delete('/:id', authenticate, deleteProduct);

module.exports = router;
