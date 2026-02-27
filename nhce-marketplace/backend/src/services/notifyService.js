// backend/src/services/notifyService.js
// Phase 5 — High-level notification helpers (delegates to smsService + emailService)

const { sendSms } = require('./smsService');
const { sendEmail } = require('./emailService');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ─── Group Buy unlocked ───────────────────────────────────────────────────────
/**
 * Notify all group-buy members + the seller when threshold is reached.
 */
const notifyGroupBuyUnlocked = async (groupBuy) => {
    try {
        const [members, product] = await Promise.all([
            prisma.groupBuyMember.findMany({
                where: { groupBuyId: groupBuy.id },
                include: { user: { select: { email: true, name: true, phone: true } } },
            }),
            prisma.product.findUnique({
                where: { id: groupBuy.productId },
                include: { seller: { select: { email: true, name: true, phone: true } } },
            }),
        ]);

        const discount = groupBuy.discount;
        const title = product.title;

        const memberMsg = `🎉 Group Buy unlocked for "${title}"! You get ${discount}% off. Login to Parrot to claim it.`;
        const sellerMsg = `👥 Group Buy for "${title}" has hit its target (${groupBuy.threshold} members). The ${discount}% discount is now active!`;

        // Notify all members in parallel (fire-and-forget)
        await Promise.allSettled([
            // Notify seller
            sendEmail({ to: product.seller.email, subject: `Group Buy Target Reached — ${title}`, text: sellerMsg }),
            sendSms({ to: product.seller.phone, message: sellerMsg }),

            // Notify each member
            ...members.map((m) => Promise.allSettled([
                sendEmail({ to: m.user.email, subject: `🎉 Group Buy Unlocked — ${title}`, text: memberMsg }),
                sendSms({ to: m.user.phone, message: memberMsg }),
            ])),
        ]);
    } catch (err) {
        console.error('[Notify] notifyGroupBuyUnlocked error:', err.message);
    }
};

// ─── Outbid notification ──────────────────────────────────────────────────────
const notifyOutbid = async ({ userId, auctionId, newBidAmount }) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, phone: true } });
        if (!user) return;
        const msg = `You've been outbid! The new leading bid is ₹${newBidAmount.toLocaleString('en-IN')}. Bid again on Parrot!`;
        await Promise.allSettled([
            sendEmail({ to: user.email, subject: `⚡ You've been outbid!`, text: msg }),
            sendSms({ to: user.phone, message: msg }),
        ]);
    } catch (err) {
        console.error('[Notify] notifyOutbid error:', err.message);
    }
};

// ─── Auction winner notification ──────────────────────────────────────────────
const notifyAuctionWinner = async ({ userId, productTitle, finalAmount }) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, phone: true } });
        if (!user) return;
        const msg = `🏆 Congratulations ${user.name}! You won "${productTitle}" at ₹${finalAmount.toLocaleString('en-IN')} on Parrot.`;
        await Promise.allSettled([
            sendEmail({ to: user.email, subject: `🏆 You won the auction!`, text: msg }),
            sendSms({ to: user.phone, message: msg }),
        ]);
    } catch (err) {
        console.error('[Notify] notifyAuctionWinner error:', err.message);
    }
};

module.exports = { notifyGroupBuyUnlocked, notifyOutbid, notifyAuctionWinner };
