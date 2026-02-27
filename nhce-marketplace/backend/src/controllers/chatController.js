// src/controllers/chatController.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/chat/:productId?page=1&limit=30
 */
const getChatHistory = async (req, res, next) => {
    try {
        const { page = 1, limit = 30 } = req.query;
        const messages = await prisma.message.findMany({
            where: { productId: req.params.productId },
            orderBy: { createdAt: 'asc' },
            skip: (parseInt(page) - 1) * parseInt(limit),
            take: parseInt(limit),
            include: { user: { select: { id: true, name: true } } },
        });
        return res.json(messages);
    } catch (err) { next(err); }
};

module.exports = { getChatHistory };
