// backend/src/controllers/auctionController.js
// Phase 4 — Auction REST endpoints (Socket does the real-time part)

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ─── GET /api/auctions — all active auctions ──────────────────────────────────
const getActiveAuctions = async (req, res, next) => {
    try {
        const auctions = await prisma.auction.findMany({
            where: { isActive: true, endsAt: { gt: new Date() } },
            orderBy: { endsAt: 'asc' }, // Ending soonest first
            include: {
                product: {
                    select: {
                        id: true, title: true, images: true, dept: true, price: true,
                        seller: { select: { name: true, dept: true } },
                    },
                },
                _count: { select: { bids: true } },
            },
        });
        return res.json(auctions);
    } catch (err) {
        next(err);
    }
};

// ─── GET /api/auctions/:id — single auction with full bid history ─────────────
const getAuctionById = async (req, res, next) => {
    try {
        const auction = await prisma.auction.findUnique({
            where: { id: req.params.id },
            include: {
                product: {
                    include: {
                        seller: { select: { id: true, name: true, dept: true } },
                    },
                },
                bids: {
                    include: { user: { select: { id: true, name: true, dept: true } } },
                    orderBy: { createdAt: 'desc' },
                    take: 50, // Last 50 bids for history
                },
                _count: { select: { bids: true } },
            },
        });

        if (!auction) return res.status(404).json({ error: 'Auction not found.' });
        return res.json(auction);
    } catch (err) {
        next(err);
    }
};

module.exports = { getActiveAuctions, getAuctionById };
