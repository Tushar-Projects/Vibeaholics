// src/sockets/auctionSocket.js
const { PrismaClient } = require('@prisma/client');
const { notifyOutbid, notifyAuctionWinner } = require('../services/notifyService');

const prisma = new PrismaClient();

// Stores active auction timers: auctionId → NodeJS.Timer
const timers = new Map();

/**
 * @param {import('socket.io').Server} io
 */
const initAuctionSocket = (io) => {
    const auction = io.of('/auction');

    auction.on('connection', (socket) => {
        console.log(`[Auction] Client connected: ${socket.id}`);

        // Client joins an auction room
        socket.on('join_auction', async ({ auctionId }) => {
            socket.join(auctionId);

            const auctionData = await prisma.auction.findUnique({ where: { id: auctionId } });
            if (!auctionData) return;

            // Broadcast initial state
            socket.emit('auction_state', auctionData);

            // Start countdown if not already running
            if (!timers.has(auctionId)) {
                const interval = setInterval(async () => {
                    const now = Date.now();
                    const endsAt = new Date(auctionData.endsAt).getTime();
                    const secondsLeft = Math.max(0, Math.floor((endsAt - now) / 1000));

                    auction.to(auctionId).emit('timer_tick', { auctionId, secondsLeft });

                    if (secondsLeft <= 0) {
                        clearInterval(interval);
                        timers.delete(auctionId);

                        // Close auction
                        const closed = await prisma.auction.update({
                            where: { id: auctionId },
                            data: { isActive: false },
                        });

                        auction.to(auctionId).emit('auction_ended', {
                            auctionId,
                            winnerId: closed.winnerId,
                            finalAmount: closed.currentBid,
                        });

                        if (closed.winnerId) {
                            const product = await prisma.product.findUnique({ where: { id: closed.productId }, select: { title: true } });
                            notifyAuctionWinner({ userId: closed.winnerId, productTitle: product.title, finalAmount: closed.currentBid }).catch(console.error);
                        }
                    }
                }, 1000);

                timers.set(auctionId, interval);
            }
        });

        // Client places a bid via socket
        socket.on('place_bid', async ({ auctionId, amount, userId }) => {
            try {
                const auctionData = await prisma.auction.findUnique({ where: { id: auctionId } });
                if (!auctionData || !auctionData.isActive) {
                    return socket.emit('bid_error', { message: 'Auction is not active' });
                }
                if (amount <= auctionData.currentBid) {
                    return socket.emit('bid_error', { message: `Bid must exceed ₹${auctionData.currentBid}` });
                }

                const prevBidderId = auctionData.winnerId;

                // Atomic update — create bid + update currentBid together
                await prisma.$transaction([
                    prisma.bid.create({ data: { auctionId, userId, amount } }),
                    prisma.auction.update({ where: { id: auctionId }, data: { currentBid: amount, winnerId: userId } }),
                ]);

                // Fetch bidder details for the broadcast
                const bidder = await prisma.user.findUnique({
                    where: { id: userId },
                    select: { name: true, email: true, dept: true },
                });
                // Name fallback: if OCR messed it up, use the email prefix
                const displayName = (bidder?.name?.trim() && bidder.name.trim() !== 'null')
                    ? bidder.name
                    : (bidder?.email?.split('@')[0] ?? 'Bidder');

                auction.to(auctionId).emit('bid_update', {
                    auctionId,
                    amount,
                    bidder: {
                        id: userId,
                        name: displayName,
                        dept: bidder?.dept ?? '',
                    },
                });

                // Notify previous leader they've been outbid (fire-and-forget)
                if (prevBidderId && prevBidderId !== userId) {
                    notifyOutbid({ userId: prevBidderId, auctionId, newBidAmount: amount }).catch(console.error);
                }
            } catch (err) {
                console.error('[Auction] place_bid error:', err.message);
                socket.emit('bid_error', { message: 'Failed to place bid. Please try again.' });
            }
        });

        socket.on('disconnect', () => {
            console.log(`[Auction] Client disconnected: ${socket.id}`);
        });
    });
};

module.exports = { initAuctionSocket };
