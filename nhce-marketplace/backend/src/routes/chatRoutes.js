// src/routes/chatRoutes.js
const router = require('express').Router();
const { getChatHistory } = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');

// Fetch paginated message history for a product room
router.get('/:productId', authenticate, getChatHistory);

module.exports = router;
