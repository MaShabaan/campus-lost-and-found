const Review = require('../models/Review');
const Item = require('../models/Item');

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const itemId = req.params.itemId;

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const existingReview = await Review.findOne({
      user: req.user._id,
      item: itemId,
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You already reviewed this item' });
    }

    const review = await Review.create({
      user: req.user._id,
      item: itemId,
      rating,
      comment,
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getItemReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ item: req.params.itemId })
      .populate('user', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  addReview,
  getItemReviews,
};