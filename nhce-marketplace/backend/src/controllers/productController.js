// backend/src/controllers/productController.js
// Phase 3 — Product CRUD with Cloudinary + Dept-Silo sorting

const { PrismaClient } = require('@prisma/client');
const { uploadImage } = require('../services/cloudinaryService');
const { recalcTrendScore } = require('../services/trendingService');

const prisma = new PrismaClient();

// ─── GET /api/products ────────────────────────────────────────────────────────
/**
 * Query params:
 *   ?dept=CSE       — dept-silo: CSE products appear first, rest follow
 *   ?page=1         — pagination (default 1)
 *   ?limit=20       — page size (default 20, max 50)
 *   ?sort=trend     — sort within each group (trend | newest | price_asc | price_desc)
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

        // ── Dept-silo: if dept provided, fetch dept products + cross-dept ─────────
        let products;
        if (dept) {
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
            // Dept products first (80%), cross-dept fill the rest (20%)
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

module.exports = { getProducts, getProductById, createProduct, deleteProduct };
