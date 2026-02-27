// backend/src/services/trendingService.js
// Phase 3 — Trend score recalculation
// Formula: trendScore = viewCount * 0.4 + reviewCount * 10 + bidCount * 8 + (isRecent ? 20 : 0)

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Recalculates and persists the trendScore for a single product.
 * Called fire-and-forget from getProductById on every view.
 *
 * @param {string} productId
 */
const recalcTrendScore = async (productId) => {
    const product = await prisma.product.findUnique({
        where: { id: productId },
        include: {
            _count: { select: { reviews: true } },
            auction: { include: { _count: { select: { bids: true } } } },
        },
    });

    if (!product) return;

    const ageMs = Date.now() - new Date(product.createdAt).getTime();
    const isRecent = ageMs < 3 * 24 * 60 * 60 * 1000; // Listed within 3 days

    const score =
        product.viewCount * 0.4 +
        product._count.reviews * 10 +
        (product.auction?._count?.bids ?? 0) * 8 +
        (isRecent ? 20 : 0);

    await prisma.product.update({
        where: { id: productId },
        data: { trendScore: parseFloat(score.toFixed(2)) },
    });
};

module.exports = { recalcTrendScore };
