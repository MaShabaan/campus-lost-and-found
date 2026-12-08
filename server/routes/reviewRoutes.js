const express = require('express');
const router = express.Router();
const { addReview, getItemReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.route('/:itemId')
  .get(getItemReviews)
  .post(protect, addReview);

module.exports = router;    