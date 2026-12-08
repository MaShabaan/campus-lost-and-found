const Item = require('../models/Item');

const createItem = async (req, res) => {
  try {
    req.body.user = req.user._id;

    if (req.file) {
      req.body.image = req.file.filename;
    }

    // The user cannot choose the item's status when creating it.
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

// Owners may edit item details, but only Staff can change its status
// through the claim approval and return process.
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

    const Claim = require('../models/Claim');
    const relatedClaims = await Claim.countDocuments({ item: item._id });

    if (relatedClaims > 0 && !isStaff) {
      return res.status(400).json({
        success: false,
        message: 'This item has claim requests and cannot be deleted by its owner.',
      });
    }

    // Staff can remove any published item. Its related claims are removed
    // as well so that the system does not keep requests for a missing item.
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

module.exports = {
  createItem,
  getItems,
  getSingleItem,
  updateItem,
  deleteItem,
};
