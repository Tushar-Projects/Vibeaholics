// src/controllers/suggestionController.js
const { getSuggestionsForUser } = require('../services/suggestionService');

const getSuggestions = async (req, res, next) => {
    try {
        const suggestions = await getSuggestionsForUser(req.params.userId);
        return res.json(suggestions);
    } catch (err) { next(err); }
};

module.exports = { getSuggestions };
