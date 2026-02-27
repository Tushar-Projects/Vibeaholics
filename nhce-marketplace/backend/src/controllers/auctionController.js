// src/controllers/auctionController.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/auctions — all active auctions
 */
const getAllAuctions = async (req, res, next) => {
    try {
        const auctions = await prisma.auction.findMany({
            where: { isActive: true },
            include: { product: { select: { title: true, images: true } } },
            orderBy: { endsAt: 'asc' },
        });
        return res.json(auctions);
    } catch (err) { next(err); }
};

/**
 * GET /api/auctions/:id
 */
const getAuction = async (req, res, next) => {
    try {
        const auction = await prisma.auction.findUnique({
            where: { id: req.params.id },
            include: { product: true, bids: { include: { user: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 10 } },
        });
        if (!auction) return res.status(404).json({ error: 'Auction not found' });
        return res.json(auction);
    } catch (err) { next(err); }
};

/**
 * GET /api/auctions/:id/bids
 */
const getBidHistory = async (req, res, next) => {
    try {
        const bids = await prisma.bid.findMany({
            where: { auctionId: req.params.id },
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { name: true, dept: true } } },
        });
        return res.json(bids);
    } catch (err) { next(err); }
};

/**
 * POST /api/auctions — create an auction for a product
 */
const createAuction = async (req, res, next) => {
    try {
        const { productId, startPrice, endsAt } = req.body;
        const auction = await prisma.auction.create({
            data: { productId, startPrice: parseFloat(startPrice), currentBid: parseFloat(startPrice), endsAt: new Date(endsAt) },
        });
        return res.status(201).json(auction);
    } catch (err) { next(err); }
};

/**
 * POST /api/auctions/:id/bid — REST fallback bid (socket is preferred)
 */
const placeBid = async (req, res, next) => {
    try {
        const { amount } = req.body;
        const auction = await prisma.auction.findUnique({ where: { id: req.params.id } });

        if (!auction || !auction.isActive) return res.status(400).json({ error: 'Auction not active' });
        if (parseFloat(amount) <= auction.currentBid) return res.status(400).json({ error: 'Bid must exceed current bid' });

        const [bid] = await prisma.$transaction([
            prisma.bid.create({ data: { auctionId: req.params.id, userId: req.user.id, amount: parseFloat(amount) } }),
            prisma.auction.update({ where: { id: req.params.id }, data: { currentBid: parseFloat(amount) } }),
        ]);
        return res.status(201).json(bid);
    } catch (err) { next(err); }
};

module.exports = { getAllAuctions, getAuction, getBidHistory, createAuction, placeBid };
