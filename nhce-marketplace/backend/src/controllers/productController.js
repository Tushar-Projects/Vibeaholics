// backend/src/controllers/productController.js
// Phase 3+6 — Product CRUD with Dept-Silo filtering and Global Sorting

const { PrismaClient } = require('@prisma/client');
const { uploadImage } = require('../services/cloudinaryService');
const { recalcTrendScore } = require('../services/trendingService');

const prisma = new PrismaClient();

// ─── GET /api/products ────────────────────────────────────────────────────────
/**
 * Query params:
 *   ?dept=CSE       — dept-silo: CSE products appear first, rest follow.
 *   ?page=1         — pagination (default 1)
 *   ?limit=20       — page size (default 20, max 50)
 *   ?sort=trend     — sort within each group (trend | newest | price_asc | price_desc)
 *                     If price_asc or price_desc, dept silo is ignored for global sort.
 *   ?q=keyword      — search title + description
 */
const getProducts = async (req, res, next) => {
    try {
        const { dept, page = '1', limit = '20', sort = 'trend', q } = req.query;
        const take = Math.min(parseInt(limit) || 20, 50);
        const skip = (Math.max(parseInt(page) || 1, 1) - 1) * take;

        // ── Build sort order ─────────────────────────────────────────────────────
        const orderMap = {
            trend: { trendScore: 'desc' },
            newest: { createdAt: 'desc' },
            price_asc: { price: 'asc' },
            price_desc: { price: 'desc' },
        };
        const orderBy = orderMap[sort] ?? { trendScore: 'desc' };

        // ── Build where clause ───────────────────────────────────────────────────
        const where = { isSold: false };
        if (q) {
            where.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
            ];
        }

        let products;

        // ── Global Sort (Price) or Dept-silo ─────────────────────────────────────
        if (sort === 'price_asc' || sort === 'price_desc') {
            // Global sort ignoring department silos completely
            products = await prisma.product.findMany({
                where,
                orderBy,
                skip,
                take,
                include: { seller: { select: { id: true, name: true, dept: true } } },
            });
        } else if (dept) {
            // Dept-silo: fetch dept products first + cross-dept
            const [deptProducts, otherProducts] = await Promise.all([
                prisma.product.findMany({
                    where: { ...where, dept },
                    orderBy,
                    include: { seller: { select: { id: true, name: true, dept: true } } },
                }),
                prisma.product.findMany({
                    where: { ...where, dept: { not: dept } },
                    orderBy,
                    include: { seller: { select: { id: true, name: true, dept: true } } },
                }),
            ]);
            // Combine and paginate in-memory since arrays are stitched
            const combined = [...deptProducts, ...otherProducts];
            products = combined.slice(skip, skip + take);
        } else {
            products = await prisma.product.findMany({
                where,
                orderBy,
                skip,
                take,
                include: { seller: { select: { id: true, name: true, dept: true } } },
            });
        }

        return res.json({ products, page: parseInt(page), limit: take });
    } catch (err) {
        next(err);
    }
};

// ─── GET /api/products/:id ────────────────────────────────────────────────────
const getProductById = async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id },
            include: {
                seller: { select: { id: true, name: true, dept: true, createdAt: true } },
                reviews: {
                    include: { user: { select: { name: true, dept: true } } },
                    orderBy: { createdAt: 'desc' },
                },
                groupBuy: { include: { members: { select: { userId: true } } } },
                auction: { select: { id: true, currentBid: true, endsAt: true, isActive: true } },
                _count: { select: { messages: true } },
            },
        });

        if (!product) return res.status(404).json({ error: 'Product not found.' });

        // Async view-count increment + trend score refresh (fire-and-forget)
        prisma.product.update({ where: { id: req.params.id }, data: { viewCount: { increment: 1 } } })
            .then(() => recalcTrendScore(req.params.id))
            .catch(console.error);

        return res.json(product);
    } catch (err) {
        next(err);
    }
};

// ─── POST /api/products ───────────────────────────────────────────────────────
/**
 * Body (multipart/form-data):
 *   - title       (string, required)
 *   - description (string, required)
 *   - price       (number, required)
 *   - dept        (string, optional — falls back to req.user.dept from JWT)
 *   - condition   (string, optional — 'New' | 'Good' | 'Fair')
 *   - images      (file[], up to 5 images)
 */
const createProduct = async (req, res, next) => {
    try {
        const { title, description, price, condition = 'Good' } = req.body;

        if (!title || !description || !price) {
            return res.status(400).json({ error: 'title, description, and price are required.' });
        }
        if (isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
            return res.status(400).json({ error: 'price must be a positive number.' });
        }

        // Dept: from body (if seller wants to cross-post) or from JWT
        const dept = (req.body.dept || req.user.dept || 'CSE').toUpperCase().trim();

        // Upload all images to Cloudinary in parallel
        const imageUrls = req.files && req.files.length > 0
            ? await Promise.all(req.files.map((f) => uploadImage(f.buffer)))
            : [];

        const product = await prisma.product.create({
            data: {
                title: title.trim(),
                description: description.trim(),
                price: parseFloat(price),
                dept,
                condition,
                images: imageUrls,
                sellerId: req.user.id,
            },
            include: { seller: { select: { id: true, name: true, dept: true } } },
        });

        return res.status(201).json(product);
    } catch (err) {
        next(err);
    }
};

// ─── DELETE /api/products/:id ─────────────────────────────────────────────────
const deleteProduct = async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({ where: { id: req.params.id } });
        if (!product) return res.status(404).json({ error: 'Product not found.' });
        if (product.sellerId !== req.user.id) return res.status(403).json({ error: 'You can only delete your own listings.' });

        await prisma.product.delete({ where: { id: req.params.id } });
        return res.json({ message: 'Product deleted.' });
    } catch (err) {
        next(err);
    }
};

// ─── POST /api/products/:id/groupbuy ─────────────────────────────────────────
/**
 * Join (or create) a group buy for a product.
 * - Idempotent: 2nd call returns the current state without re-adding.
 * - When memberCount reaches threshold → sets isUnlocked = true + notifies everyone.
 */
const joinGroupBuy = async (req, res, next) => {
    const { notifyGroupBuyUnlocked } = require('../services/notifyService');
    try {
        const productId = req.params.id;
        const userId = req.user.id;

        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { title: true, sellerId: true },
        });
        if (!product) return res.status(404).json({ error: 'Product not found.' });
        if (product.sellerId === userId) {
            return res.status(403).json({ error: 'Sellers cannot join their own group buy.' });
        }

        // ── Get or create the GroupBuy for this product ────────────────────────
        let groupBuy = await prisma.groupBuy.findUnique({ where: { productId } });
        if (!groupBuy) {
            groupBuy = await prisma.groupBuy.create({
                data: { productId, threshold: 5, discount: 15, isUnlocked: false },
            });
        }

        if (groupBuy.isUnlocked) {
            const count = await prisma.groupBuyMember.count({ where: { groupBuyId: groupBuy.id } });
            return res.json({ groupBuy, memberCount: count, alreadyUnlocked: true });
        }

        // ── Add member (upsert to prevent duplicates) ──────────────────────────
        const alreadyJoined = await prisma.groupBuyMember.findUnique({
            where: { groupBuyId_userId: { groupBuyId: groupBuy.id, userId } },
        });
        if (!alreadyJoined) {
            await prisma.groupBuyMember.create({ data: { groupBuyId: groupBuy.id, userId } });
        }

        // ── Check threshold ─────────────────────────────────────────────────────
        const memberCount = await prisma.groupBuyMember.count({ where: { groupBuyId: groupBuy.id } });
        let justUnlocked = false;

        if (memberCount >= groupBuy.threshold && !groupBuy.isUnlocked) {
            await prisma.groupBuy.update({
                where: { id: groupBuy.id },
                data: { isUnlocked: true },
            });
            justUnlocked = true;

            // Refetch groupBuy to pass to notification
            const updatedGroupBuy = await prisma.groupBuy.findUnique({
                where: { id: groupBuy.id },
                include: { members: true }
            });

            // Fire-and-forget — notify everyone asynchronously
            notifyGroupBuyUnlocked(updatedGroupBuy).catch(console.error);
        }

        // Always return the fresh groupBuy including its members array
        // so GroupBuyWidget can evaluate `initiallyJoined` properly.
        const finalGroupBuy = await prisma.groupBuy.findUnique({
            where: { id: groupBuy.id },
            include: { members: { select: { userId: true } } }
        });

        return res.json({ groupBuy: finalGroupBuy, memberCount, justUnlocked });
    } catch (err) {
        next(err);
    }
};

// ─── POST /api/products/:id/pay ───────────────────────────────────────────────
/**
 * Mock payment: mark product as sold, create Order record.
 * A real implementation would integrate Razorpay/Stripe first.
 */
const processPayment = async (req, res, next) => {
    try {
        const productId = req.params.id;
        const buyerId = req.user.id;

        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { id: true, price: true, isSold: true, sellerId: true, title: true },
        });

        if (!product) return res.status(404).json({ error: 'Product not found.' });
        if (product.isSold) return res.status(409).json({ error: 'This product has already been sold.' });
        if (product.sellerId === buyerId) return res.status(403).json({ error: 'You cannot purchase your own listing.' });

        // Atomic: create order + mark sold
        const [order] = await prisma.$transaction([
            prisma.order.create({
                data: { productId, buyerId, amount: product.price, status: 'COMPLETED' },
            }),
            prisma.product.update({
                where: { id: productId },
                data: { isSold: true },
            }),
        ]);

        console.log(`[Payment] Order ${order.id} — ${product.title} sold to ${buyerId} for ₹${product.price}`);
        return res.status(201).json({ order, message: 'Payment successful! Product marked as sold.' });
    } catch (err) { next(err); }
};

module.exports = { getProducts, getProductById, createProduct, deleteProduct, joinGroupBuy, processPayment };


