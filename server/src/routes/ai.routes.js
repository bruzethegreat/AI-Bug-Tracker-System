const express = require('express');
const { regenerateAITags } = require('../controllers/ai.controller');
const { auth } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.post('/bugs/:id/tags/ai', auth, aiLimiter, regenerateAITags);

module.exports = router;