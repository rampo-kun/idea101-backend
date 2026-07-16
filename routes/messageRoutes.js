const express = require('express');
const router = express.Router();
const { getMessages } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

// Only authenticated users can fetch messages
router.get('/:conversationId', protect, getMessages);

module.exports = router;