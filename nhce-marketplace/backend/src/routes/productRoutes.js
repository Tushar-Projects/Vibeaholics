// backend/src/routes/productRoutes.js
// Phase 3 + 5 + 6 — Product routes

const router = require('express').Router();
const {
    getProducts,
    getProductById,
    createProduct,
    deleteProduct,
    joinGroupBuy,
    processPayment,
} = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// ── Public ────────────────────────────────────────────────────────────────────
router.get('/', getProducts);
router.get('/:id', getProductById);

// ── Protected (JWT required) ──────────────────────────────────────────────────
router.post('/', authenticate, upload.array('images', 5), createProduct);
router.post('/:id/groupbuy', authenticate, joinGroupBuy);
router.post('/:id/pay', authenticate, processPayment);
router.delete('/:id', authenticate, deleteProduct);

module.exports = router;
