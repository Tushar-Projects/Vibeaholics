// src/routes/groupBuyRoutes.js
const router = require('express').Router();
const { createGroupBuy, joinGroupBuy, getGroupBuy } = require('../controllers/groupBuyController');
const { authenticate } = require('../middleware/auth');

router.get('/:productId', getGroupBuy);                   // Public: see group buy status
router.post('/', authenticate, createGroupBuy);           // Auth: create group buy for product
router.post('/:id/join', authenticate, joinGroupBuy);     // Auth: join group buy

module.exports = router;
