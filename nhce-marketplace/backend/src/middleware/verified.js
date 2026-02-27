// src/middleware/verified.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Must be used AFTER authenticate middleware.
 * Blocks unverified users from submitting reviews.
 */
const requireVerified = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { isVerified: true } });
        if (!user || !user.isVerified) {
            return res.status(403).json({ error: 'Only verified NHCE students can perform this action' });
        }
        next();
    } catch (err) {
        next(err);
    }
};

module.exports = { requireVerified };
