// src/routes/auctionRoutes.js
const router = require('express').Router();
const {
    createAuction,
    getAuction,
    getAllAuctions,
    placeBid,
    getBidHistory,
} = require('../controllers/auctionController');
const { authenticate } = require('../middleware/auth');

router.get('/', getAllAuctions);                          // Public: active auction list
router.get('/:id', getAuction);                          // Public: single auction
router.get('/:id/bids', getBidHistory);                  // Public: bid history
router.post('/', authenticate, createAuction);           // Auth: create auction
router.post('/:id/bid', authenticate, placeBid);         // Auth: place a REST bid

module.exports = router;
