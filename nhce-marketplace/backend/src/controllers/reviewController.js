// src/controllers/reviewController.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/reviews/:productId
 */
const getReviews = async (req, res, next) => {
    try {
        const reviews = await prisma.review.findMany({
            where: { productId: req.params.productId },
            include: { user: { select: { name: true, dept: true } } },
            orderBy: { createdAt: 'desc' },
        });

        // Compute average rating
        const avgRating = reviews.length
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;

        return res.json({ reviews, avgRating: parseFloat(avgRating.toFixed(1)), count: reviews.length });
    } catch (err) { next(err); }
};

/**
 * POST /api/reviews/:productId    (verified users only — enforced by middleware)
 */
const createReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });

        // Prevent duplicate reviews
        const existing = await prisma.review.findFirst({
            where: { productId: req.params.productId, userId: req.user.id },
        });
        if (existing) return res.status(409).json({ error: 'You have already reviewed this product' });

        const review = await prisma.review.create({
            data: { productId: req.params.productId, userId: req.user.id, rating: parseInt(rating), comment },
            include: { user: { select: { name: true } } },
        });

        return res.status(201).json(review);
    } catch (err) { next(err); }
};

module.exports = { getReviews, createReview };
