// src/services/notifyService.js
const { sendSms } = require('./smsService');
const { sendEmail } = require('./emailService');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Notify all group buy members when threshold is met.
 */
const notifyGroupBuyUnlocked = async (groupBuy) => {
    const members = await prisma.groupBuyMember.findMany({
        where: { groupBuyId: groupBuy.id },
        include: { user: { select: { email: true, name: true } } },
    });

    const product = await prisma.product.findUnique({ where: { id: groupBuy.productId }, select: { title: true } });

    for (const member of members) {
        const msg = `🎉 Group Buy unlocked for "${product.title}"! You get ${groupBuy.discount}% off. Login to NHCE Marketplace to claim it.`;
        await sendEmail({ to: member.user.email, subject: 'Group Buy Unlocked!', text: msg });
    }
};

/**
 * Notify outbid user.
 */
const notifyOutbid = async ({ userId, auctionId, newBidAmount }) => {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
    if (!user) return;
    const msg = `You've been outbid! New leading bid: ₹${newBidAmount}. Quick, place a higher bid!`;
    await sendEmail({ to: user.email, subject: 'You\'ve been outbid!', text: msg });
};

/**
 * Notify auction winner.
 */
const notifyAuctionWinner = async ({ userId, productTitle, finalAmount }) => {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
    if (!user) return;
    const msg = `Congratulations ${user.name}! You won the auction for "${productTitle}" at ₹${finalAmount}.`;
    await sendEmail({ to: user.email, subject: '🏆 You won the auction!', text: msg });
};

module.exports = { notifyGroupBuyUnlocked, notifyOutbid, notifyAuctionWinner };
