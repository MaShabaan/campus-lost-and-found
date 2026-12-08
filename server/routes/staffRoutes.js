const express = require('express');
const router = express.Router();

const {
  getStaffMembers,
  createStaff,
  blockStudent,
  unblockStudent,
} = require('../controllers/staffController');

const {
  protect,
  staffOnly,
  staffManagerOnly,
} = require('../middleware/authMiddleware');

// Only the main Staff manager can view and add Staff accounts.
router.get('/', protect, staffManagerOnly, getStaffMembers);
router.post('/', protect, staffManagerOnly, createStaff);

// Any Staff member can block or unblock a Student account.
router.patch('/students/:userId/block', protect, staffOnly, blockStudent);
router.patch('/students/:userId/unblock', protect, staffOnly, unblockStudent);

module.exports = router;
