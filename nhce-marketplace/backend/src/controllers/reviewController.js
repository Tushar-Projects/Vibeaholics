// backend/src/controllers/reviewController.js
// Phase 5 — Trust-weighted review system

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ─── GET /api/reviews/:productId — public ─────────────────────────────────────
const getReviews = async (req, res, next) => {
    try {
        const reviews = await prisma.review.findMany({
            where: { productId: req.params.productId },
            include: {
                user: { select: { name: true, dept: true, isVerified: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        const avgRating = reviews.length
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;

        return res.json({ reviews, avgRating: parseFloat(avgRating.toFixed(1)), count: reviews.length });
    } catch (err) { next(err); }
};

// ─── POST /api/reviews/:productId — auth + verified required ─────────────────
const createReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        const productId = req.params.productId;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
        }

        // ── Prevent duplicate reviews ────────────────────────────────────────────
        const existing = await prisma.review.findFirst({
            where: { productId, userId: req.user.id },
        });
        if (existing) return res.status(409).json({ error: 'You have already reviewed this product.' });

        // ── Fetch product to get seller ID ────────────────────────────────────────
        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { sellerId: true },
        });
        if (!product) return res.status(404).json({ error: 'Product not found.' });
        if (product.sellerId === req.user.id) {
            return res.status(403).json({ error: 'You cannot review your own listing.' });
        }

        // ── Create review ─────────────────────────────────────────────────────────
        const review = await prisma.review.create({
            data: { productId, userId: req.user.id, rating: parseInt(rating), comment: comment?.trim() || '' },
            include: { user: { select: { name: true, dept: true, isVerified: true } } },
        });

        // ── Recalculate seller trust score (async, fire-and-forget) ───────────────
        // Trust formula:
        //   - Verified reviewer  → contributes rating × 1.0
        //   - Unverified reviewer → contributes rating × 0.3
        // Trust score = weighted sum / (1.0 × verifiedCount + 0.3 × unverifiedCount) * 5
        // Capped to [0, 5], stored on User.trustScore
        recalcTrustScore(product.sellerId).catch(console.error);

        return res.status(201).json(review);
    } catch (err) { next(err); }
};

// ─── GET /api/reviews/seller/:userId — seller trust profile ──────────────────
const getSellerReviews = async (req, res, next) => {
    try {
        // All products this seller has listed
        const products = await prisma.product.findMany({
            where: { sellerId: req.params.userId },
            select: { id: true },
        });
        const productIds = products.map((p) => p.id);

        const reviews = await prisma.review.findMany({
            where: { productId: { in: productIds } },
            include: { user: { select: { name: true, dept: true, isVerified: true } } },
            orderBy: { createdAt: 'desc' },
        });

        const seller = await prisma.user.findUnique({
            where: { id: req.params.userId },
            select: { name: true, dept: true, trustScore: true, isVerified: true },
        });

        return res.json({ seller, reviews });
    } catch (err) { next(err); }
};

// ─── Internal: trust score recalculation ──────────────────────────────────────
const recalcTrustScore = async (sellerId) => {
    const products = await prisma.product.findMany({
        where: { sellerId },
        select: { id: true },
    });
    const productIds = products.map((p) => p.id);

    const reviews = await prisma.review.findMany({
        where: { productId: { in: productIds } },
        include: { user: { select: { isVerified: true } } },
    });

    if (reviews.length === 0) return;

    let weightedSum = 0;
    let totalWeight = 0;

    for (const r of reviews) {
        const weight = r.user.isVerified ? 1.0 : 0.3; // Verified reviewer = full weight
        weightedSum += r.rating * weight;
        totalWeight += weight;
    }

    const trustScore = totalWeight > 0
        ? Math.min(5, parseFloat((weightedSum / totalWeight).toFixed(2)))
        : 0;

    await prisma.user.update({ where: { id: sellerId }, data: { trustScore } });
    console.log(`[Trust] Seller ${sellerId} trust score → ${trustScore}`);
};

module.exports = { getReviews, createReview, getSellerReviews };
