const multer = require('multer');
const path = require('path');

// Configure where and how the files are stored
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Make sure to create an 'uploads' folder in your backend root!
  },
  filename: function (req, file, cb) {
    // Create a unique filename: timestamp-originalName
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

// Filter to only allow images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

module.exports = upload;