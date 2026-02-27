// src/services/trendingService.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Recompute and persist trend score for a product.
 * Score = viewCount * 0.4 + recencyBoost * 0.4 + reviewCount * 0.2
 */
const recalcTrendScore = async (productId) => {
    const product = await prisma.product.findUnique({
        where: { id: productId },
        include: { _count: { select: { reviews: true } } },
    });

    if (!product) return;

    const ageHours = (Date.now() - new Date(product.createdAt).getTime()) / 3_600_000;
    const recencyBoost = Math.max(0, 100 - ageHours); // Decays over 100 hours

    const score =
        product.viewCount * 0.4 +
        recencyBoost * 0.4 +
        product._count.reviews * 0.2;

    await prisma.product.update({ where: { id: productId }, data: { trendScore: score } });
};

module.exports = { recalcTrendScore };
