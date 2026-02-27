// backend/src/routes/auctionRoutes.js
// Phase 4 — Auction REST routes

const router = require('express').Router();
const { getActiveAuctions, getAuctionById } = require('../controllers/auctionController');

// GET /api/auctions
router.get('/', getActiveAuctions);

// GET /api/auctions/:id
router.get('/:id', getAuctionById);

module.exports = router;
