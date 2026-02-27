// src/routes/suggestionRoutes.js
const router = require('express').Router();
const { getSuggestions } = require('../controllers/suggestionController');
const { authenticate } = require('../middleware/auth');

router.get('/:userId', authenticate, getSuggestions);

module.exports = router;
