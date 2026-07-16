const User = require('../models/User');

// @desc    Get top-ranked influencers
// @route   GET /api/users/leaderboard
// @access  Public (or Private, depending on preference)
const getLeaderboard = async (req, res) => {
  try {
    // Find only influencers, sort by averageScore in descending order (-1)
    const topInfluencers = await User.find({ role: 'influencer' })
      .sort({ 'rating.averageScore': -1 })
      .select('name categories rating socials.youtube'); // Only send necessary fields

    res.status(200).json(topInfluencers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getLeaderboard };