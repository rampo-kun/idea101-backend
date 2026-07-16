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

// @desc    Get all recent conversations for the logged-in user
// @route   GET /api/chat/conversations
const getConversations = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .populate("sender receiver", "name role avatar"); // Ensure we get the names

    const chatMap = new Map();
    let totalUnread = 0;

    messages.forEach((msg) => {
      // Determine who the *other* person is in this message
      const isSender = msg.sender._id.toString() === req.user._id.toString();
      const otherUser = isSender ? msg.receiver : msg.sender;
      const otherUserId = otherUser._id.toString();

      if (!chatMap.has(otherUserId)) {
        chatMap.set(otherUserId, {
          user: {
            _id: otherUserId,
            name: otherUser.name,
            role: otherUser.role,
          },
          lastMessage: msg.text,
          updatedAt: msg.createdAt,
          unreadCount: 0,
        });
      }

      // If you are the receiver and it's unread, increment
      if (!isSender && !msg.read) {
        chatMap.get(otherUserId).unreadCount += 1;
        totalUnread += 1;
      }
    });

    res.json({
      conversations: Array.from(chatMap.values()),
      totalUnread,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Mark messages from a specific user as read
// @route   PUT /api/chat/:targetUserId/read
const markAsRead = async (req, res) => {
  try {
    await Message.updateMany(
      { sender: req.params.targetUserId, receiver: req.user._id, read: false },
      { $set: { read: true } },
    );
    res.json({ message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Make sure to export the new functions
module.exports = {
  searchUsers,
  getMessages,
  sendMessage,
  getConversations,
  markAsRead,
};
