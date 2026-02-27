// src/controllers/departmentController.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];

const getDepartments = async (req, res, next) => {
    try {
        return res.json(DEPARTMENTS);
    } catch (err) { next(err); }
};

/**
 * GET /api/departments/:deptName/feed
 * Returns 80% dept-specific products + 20% cross-dept trending
 */
const getDeptFeed = async (req, res, next) => {
    try {
        const { deptName } = req.params;
        const limit = parseInt(req.query.limit) || 20;

        const deptLimit = Math.floor(limit * 0.8);
        const crossLimit = limit - deptLimit;

        const [deptProducts, crossProducts] = await Promise.all([
            prisma.product.findMany({
                where: { dept: deptName },
                orderBy: { trendScore: 'desc' },
                take: deptLimit,
            }),
            prisma.product.findMany({
                where: { dept: { not: deptName } },
                orderBy: { trendScore: 'desc' },
                take: crossLimit,
            }),
        ]);

        return res.json([...deptProducts, ...crossProducts]);
    } catch (err) { next(err); }
};

module.exports = { getDepartments, getDeptFeed };
