const Message = require("../models/Message");
const User = require("../models/User");

// @desc    Search for users by name
// @route   GET /api/chat/search?q=name
const searchUsers = async (req, res) => {
  try {
    const keyword = req.query.q
      ? {
          name: { $regex: req.query.q, $options: "i" },
          _id: { $ne: req.user._id }, // Don't return the logged-in user
        }
      : {};

    const users = await User.find(keyword).select(
      "name role categories rating",
    );
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get chat history with a specific user
// @route   GET /api/chat/:targetUserId
const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.targetUserId },
        { sender: req.params.targetUserId, receiver: req.user._id },
      ],
    }).sort({ createdAt: 1 }); // Oldest to newest for chat UI

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Send a message
// @route   POST /api/chat/:targetUserId
const sendMessage = async (req, res) => {
  try {
    const message = await Message.create({
      sender: req.user._id,
      receiver: req.params.targetUserId,
      text: req.body.text,
    });
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { searchUsers, getMessages, sendMessage };
