const express = require('express');
const router = express.Router();

const {
  createItem,
  getItems,
  getSingleItem,
  updateItem,
  deleteItem,
  addToCart,
  getCartItems,
  removeFromCart,
} = require('../controllers/itemController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/cart/my', protect, getCartItems);
router.post('/cart/:id', protect, addToCart);
router.delete('/cart/:id', protect, removeFromCart);

// Item routes
router.route('/')
  .get(protect, getItems)
  .post(protect, upload.single('image'), createItem);

router.route('/:id')
  .get(protect, getSingleItem)
  .put(protect, updateItem)
  .delete(protect, deleteItem);

module.exports = router;