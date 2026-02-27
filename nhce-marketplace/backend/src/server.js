// src/server.js
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { initAuctionSocket } = require('./sockets/auctionSocket');
const { initChatSocket } = require('./sockets/chatSocket');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Attach socket namespaces
initAuctionSocket(io);
initChatSocket(io);

server.listen(PORT, () => {
  console.log(`🚀 NHCE Server running on port ${PORT}`);
});
