const Item = require('../models/Item');
const Claim = require('../models/Claim');

const createItem = async (req, res) => {
  try {
    req.body.user = req.user._id;

    if (req.file) {
      req.body.image = req.file.filename;
    }

    req.body.status = 'Active';

    const item = await Item.create(req.body);

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getItems = async (req, res) => {
  try {
    const filters = {};

    if (req.query.title) {
      filters.title = {
        $regex: req.query.title,
        $options: 'i',
      };
    }

    if (req.query.category) {
      filters.category = req.query.category;
    }

    if (req.query.type) {
      filters.type = req.query.type;
    }

    if (req.query.status) {
      filters.status = req.query.status;
    }

    const items = await Item.find(filters)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSingleItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('user', 'name email');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to update this item.',
      });
    }

    const allowedChanges = {};

    if (req.body.title !== undefined) {
      allowedChanges.title = req.body.title;
    }

    if (req.body.description !== undefined) {
      allowedChanges.description = req.body.description;
    }

    if (req.body.category !== undefined) {
      allowedChanges.category = req.body.category;
    }

    if (req.body.type !== undefined) {
      allowedChanges.type = req.body.type;
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      allowedChanges,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updatedItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    const isStaff = req.user.role === 'staff';
    const isOwner = item.user.toString() === req.user._id.toString();

    if (!isStaff && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to delete this item.',
      });
    }

    const relatedClaims = await Claim.countDocuments({ item: item._id });

    if (relatedClaims > 0 && !isStaff) {
      return res.status(400).json({
        success: false,
        message: 'This item has claim requests and cannot be deleted by its owner.',
      });
    }

    if (isStaff) {
      await Claim.deleteMany({ item: item._id });
    }

    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Item deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const addToCart = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.cart.includes(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Item already in cart' });
    }

    item.cart.push(req.user._id);
    await item.save();

    res.status(200).json({ success: true, message: 'Item added to cart' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCartItems = async (req, res) => {
  try {
    const items = await Item.find({ cart: req.user._id }).populate('user', 'name email');
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    item.cart = item.cart.filter(
      (userId) => userId.toString() !== req.user._id.toString()
    );
    await item.save();

    res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createItem,
  getItems,
  getSingleItem,
  updateItem,
  deleteItem,
  addToCart,
  getCartItems,
  removeFromCart,
};