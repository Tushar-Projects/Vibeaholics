// src/routes/productRoutes.js
const router = require('express').Router();
const {
    createProduct,
    getProducts,
    getProductById,
    deleteProduct,
} = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/', getProducts);                              // Public: browse all / by dept
router.get('/:id', getProductById);                       // Public: product detail
router.post('/', authenticate, upload.array('images', 5), createProduct);  // Auth required
router.delete('/:id', authenticate, deleteProduct);       // Auth + owner check inside controller

module.exports = router;
