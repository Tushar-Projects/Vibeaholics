// src/controllers/productController.js
const { PrismaClient } = require('@prisma/client');
const { uploadBuffer } = require('../services/cloudinaryService');
const { recalcTrendScore } = require('../services/trendingService');

const prisma = new PrismaClient();

/**
 * GET /api/products?dept=CSE&page=1&limit=20
 */
const getProducts = async (req, res, next) => {
    try {
        const { dept, page = 1, limit = 20 } = req.query;
        const where = dept ? { dept } : {};

        const products = await prisma.product.findMany({
            where,
            orderBy: { trendScore: 'desc' },
            skip: (page - 1) * parseInt(limit),
            take: parseInt(limit),
            include: { seller: { select: { id: true, name: true, dept: true } } },
        });

        return res.json(products);
    } catch (err) {
        next(err);
    }
};

/**
 * GET /api/products/:id
 */
const getProductById = async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id },
            include: {
                seller: { select: { id: true, name: true, dept: true } },
                reviews: { include: { user: { select: { name: true } } } },
            },
        });

        if (!product) return res.status(404).json({ error: 'Product not found' });

        // Increment view count and recalc trend score
        await prisma.product.update({
            where: { id: req.params.id },
            data: { viewCount: { increment: 1 } },
        });
        recalcTrendScore(req.params.id).catch(console.error); // fire-and-forget

        return res.json(product);
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/products     (requires auth + image upload middleware)
 */
const createProduct = async (req, res, next) => {
    try {
        const { title, description, price, dept } = req.body;
        const sellerId = req.user.id;

        // Upload all images to Cloudinary
        const imageUrls = await Promise.all(
            (req.files || []).map((f) => uploadBuffer(f.buffer, 'nhce-products'))
        );

        const product = await prisma.product.create({
            data: { title, description, price: parseFloat(price), dept, sellerId, images: imageUrls },
        });

        return res.status(201).json(product);
    } catch (err) {
        next(err);
    }
};

/**
 * DELETE /api/products/:id
 */
const deleteProduct = async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({ where: { id: req.params.id } });
        if (!product) return res.status(404).json({ error: 'Product not found' });
        if (product.sellerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

        await prisma.product.delete({ where: { id: req.params.id } });
        return res.json({ message: 'Product deleted' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getProducts, getProductById, createProduct, deleteProduct };
