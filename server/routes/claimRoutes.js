const express = require('express');
const router = express.Router();

const {
  createClaim,
  getMyClaims,
  getAllClaims,
  reviewClaim,
  markClaimReturned,
} = require('../controllers/claimController');

const {
  protect,
  studentOnly,
  staffOnly,
} = require('../middleware/authMiddleware');

router.post('/', protect, studentOnly, createClaim);
router.get('/my', protect, studentOnly, getMyClaims);

router.get('/', protect, staffOnly, getAllClaims);
router.patch('/:id/review', protect, staffOnly, reviewClaim);
router.patch('/:id/return', protect, staffOnly, markClaimReturned);

module.exports = router;
