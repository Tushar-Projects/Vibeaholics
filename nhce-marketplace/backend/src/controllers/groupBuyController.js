// src/controllers/groupBuyController.js
const { PrismaClient } = require('@prisma/client');
const { notifyGroupBuyUnlocked } = require('../services/notifyService');

const prisma = new PrismaClient();

const getGroupBuy = async (req, res, next) => {
    try {
        const gb = await prisma.groupBuy.findUnique({
            where: { productId: req.params.productId },
            include: { members: { include: { user: { select: { name: true } } } } },
        });
        if (!gb) return res.status(404).json({ error: 'No group buy for this product' });
        return res.json(gb);
    } catch (err) { next(err); }
};

const createGroupBuy = async (req, res, next) => {
    try {
        const { productId, threshold, discount } = req.body;
        const gb = await prisma.groupBuy.create({
            data: { productId, threshold: parseInt(threshold), discount: parseFloat(discount) },
        });
        return res.status(201).json(gb);
    } catch (err) { next(err); }
};

const joinGroupBuy = async (req, res, next) => {
    try {
        const gb = await prisma.groupBuy.findUnique({ where: { id: req.params.id }, include: { members: true } });
        if (!gb) return res.status(404).json({ error: 'Group buy not found' });

        const alreadyJoined = gb.members.some((m) => m.userId === req.user.id);
        if (alreadyJoined) return res.status(409).json({ error: 'Already joined' });

        await prisma.groupBuyMember.create({ data: { groupBuyId: gb.id, userId: req.user.id } });

        const memberCount = gb.members.length + 1;

        // Check if threshold is met
        if (!gb.isUnlocked && memberCount >= gb.threshold) {
            await prisma.groupBuy.update({ where: { id: gb.id }, data: { isUnlocked: true } });
            notifyGroupBuyUnlocked(gb).catch(console.error); // fire-and-forget SMS/email
        }

        return res.json({ message: 'Joined group buy', memberCount, isUnlocked: memberCount >= gb.threshold });
    } catch (err) { next(err); }
};

module.exports = { getGroupBuy, createGroupBuy, joinGroupBuy };
