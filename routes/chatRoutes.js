const express = require("express");
const router = express.Router();
const {
  searchUsers,
  getMessages,
  sendMessage,
} = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

router.get("/search", protect, searchUsers);
router.get("/:targetUserId", protect, getMessages);
router.post("/:targetUserId", protect, sendMessage);

module.exports = router;
