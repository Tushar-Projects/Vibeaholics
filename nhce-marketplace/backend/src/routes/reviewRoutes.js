// backend/src/routes/reviewRoutes.js
// Phase 5 — Review routes

const router = require('express').Router();
const { createReview, getReviews, getSellerReviews } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const { requireVerified } = require('../middleware/verified');

// GET /api/reviews/:productId — public, lists reviews + avg rating
router.get('/:productId', getReviews);

// GET /api/reviews/seller/:userId — public, trust profile page
router.get('/seller/:userId', getSellerReviews);

// POST /api/reviews/:productId — auth + NHCE-verified only
router.post('/:productId', authenticate, requireVerified, createReview);

module.exports = router;
