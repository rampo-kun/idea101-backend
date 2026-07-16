const express = require('express');
const router = express.Router();
// Import addComment here
const { getPosts, createPost, toggleLike, addComment } = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(protect, getPosts)
  .post(protect, upload.single('image'), createPost); 

router.put('/:id/like', protect, toggleLike);

// Add the comment route here
router.post('/:id/comments', protect, addComment);

module.exports = router;