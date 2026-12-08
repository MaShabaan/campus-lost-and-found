const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  changePassword,
  updateProfilePicture,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/change-password', protect, changePassword);
router.patch('/profile-picture', protect, upload.single('image'), updateProfilePicture);

module.exports = router;
