// src/routes/reviewRoutes.js
const router = require('express').Router();
const { createReview, getReviews } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const { requireVerified } = require('../middleware/verified');

router.get('/:productId', getReviews);                              // Public
router.post('/:productId', authenticate, requireVerified, createReview); // Verified users only

module.exports = router;
