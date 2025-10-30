const express = require('express');
const router = express.Router();
const {
  getMessages,
  createMessage,
} = require('../controllers/message.controller');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, createMessage);

router.get('/:conversationId', authMiddleware, getMessages);

module.exports = router;
