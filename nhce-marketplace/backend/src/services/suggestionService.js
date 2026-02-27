// src/services/suggestionService.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Suggest products for a user based on:
 *  1. Dept-affinity: products from same dept they haven't seen/reviewed
 *  2. Trending cross-dept products
 */
const getSuggestionsForUser = async (userId) => {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { dept: true } });
    if (!user) return [];

    const reviewed = await prisma.review.findMany({ where: { userId }, select: { productId: true } });
    const reviewedIds = reviewed.map((r) => r.productId);

    const [deptSuggestions, trending] = await Promise.all([
        prisma.product.findMany({
            where: { dept: user.dept, id: { notIn: reviewedIds } },
            orderBy: { trendScore: 'desc' },
            take: 5,
        }),
        prisma.product.findMany({
            where: { dept: { not: user.dept }, id: { notIn: reviewedIds } },
            orderBy: { trendScore: 'desc' },
            take: 5,
        }),
    ]);

    return [...deptSuggestions, ...trending];
};

module.exports = { getSuggestionsForUser };
