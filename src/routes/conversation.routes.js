const express = require("express");
const router = express.Router();
const {
  getConversations,
  getConversationById,
  createConversation,
  deleteConversation,
} = require("../controllers/conversation.controller");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/", authMiddleware, getConversations);
router.post("/", authMiddleware, createConversation);

router.get("/:id", authMiddleware, getConversationById);
router.delete("/:id", authMiddleware, deleteConversation);

module.exports = router;
