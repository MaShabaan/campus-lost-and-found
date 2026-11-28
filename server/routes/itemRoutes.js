const express = require('express');
const router = express.Router();
const {
  createItem,
  getItems,
  getSingleItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(getItems).post(protect, createItem);
router.route('/:id').get(getSingleItem).put(protect, updateItem).delete(protect, deleteItem);

module.exports = router;