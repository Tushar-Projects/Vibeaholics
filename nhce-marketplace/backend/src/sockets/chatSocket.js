// src/sockets/chatSocket.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * @param {import('socket.io').Server} io
 */
const initChatSocket = (io) => {
    const chat = io.of('/chat');

    chat.on('connection', (socket) => {
        console.log(`[Chat] Client connected: ${socket.id}`);

        // Join a product-specific chat room
        socket.on('join_room', ({ productId }) => {
            socket.join(productId);
            console.log(`[Chat] Socket ${socket.id} joined room: ${productId}`);
        });

        // Receive and broadcast a message, persist to DB
        socket.on('send_message', async ({ productId, message, userId }) => {
            try {
                const saved = await prisma.message.create({
                    data: { productId, userId, text: message },
                    include: { user: { select: { id: true, name: true } } },
                });

                chat.to(productId).emit('new_message', {
                    sender: saved.user,
                    message: saved.text,
                    timestamp: saved.createdAt,
                });
            } catch (err) {
                socket.emit('chat_error', { message: 'Failed to send message' });
            }
        });

        socket.on('leave_room', ({ productId }) => {
            socket.leave(productId);
        });

        socket.on('disconnect', () => {
            console.log(`[Chat] Client disconnected: ${socket.id}`);
        });
    });
};

module.exports = { initChatSocket };
