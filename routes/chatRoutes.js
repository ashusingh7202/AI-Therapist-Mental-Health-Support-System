const express = require('express');
const router = express.Router();
const { handleMessage } = require('../controllers/chatController');

// POST /api/chat/message
router.post('/message', handleMessage);

// GET /api/chat/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI Therapist API is running 💙' });
});

module.exports = router;
