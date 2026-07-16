const express = require("express");
const router = express.Router();
const {
  searchUsers,
  getMessages,
  sendMessage,
  getConversations,
  markAsRead,
} = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

router.get("/search", protect, searchUsers);
router.get("/conversations", protect, getConversations); // <-- MUST BE ABOVE :targetUserId
router.get("/:targetUserId", protect, getMessages);
router.post("/:targetUserId", protect, sendMessage);
router.put("/:targetUserId/read", protect, markAsRead); // <-- New read route

module.exports = router;
