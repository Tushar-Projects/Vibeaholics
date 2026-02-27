// src/routes/index.js — Central route aggregator
const router = require('express').Router();

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const auctionRoutes = require('./auctionRoutes');
const reviewRoutes = require('./reviewRoutes');
const groupBuyRoutes = require('./groupBuyRoutes');
const departmentRoutes = require('./departmentRoutes');
const chatRoutes = require('./chatRoutes');
const suggestionRoutes = require('./suggestionRoutes');

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/auctions', auctionRoutes);
router.use('/reviews', reviewRoutes);
router.use('/group-buy', groupBuyRoutes);
router.use('/departments', departmentRoutes);
router.use('/chat', chatRoutes);
router.use('/suggestions', suggestionRoutes);

module.exports = router;
