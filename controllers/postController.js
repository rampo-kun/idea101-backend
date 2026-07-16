const Post = require('../models/Post');

// @desc    Get all posts for the feed
// @route   GET /api/posts
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name role')
      .populate('comments.user', 'name')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create a new post
// @route   POST /api/posts
const createPost = async (req, res) => {
  try {
    // If an image was uploaded by Multer, save its path
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    const post = await Post.create({
      author: req.user._id,
      content: req.body.content,
      image: imagePath,
    });

    const populatedPost = await post.populate('author', 'name role');

    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Toggle like on a post
// @route   PUT /api/posts/:id/like
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: 'Post not found',
      });
    }

    const isLiked = post.likes.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (isLiked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();

    res.json(post.likes);
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

const addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const newComment = {
      user: req.user._id, // Set the author to the logged-in user
      text: req.body.text
    };

    post.comments.push(newComment);
    await post.save();

    // Populate the user data so the frontend can display their name
    await post.populate('comments.user', 'name');

    res.status(201).json(post.comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getPosts, createPost, toggleLike, addComment }; // Export it!