const Item = require("../models/Item");
const createItem = async (req, res) => {
  try {
    req.body.user = req.user.id;

    if (req.file) {
      req.body.image = req.file.filename;
    }

    const item = await Item.create(req.body);

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getItems = async (req, res) => {
  try {
    const filters = {};

    if (req.query.title) {
      filters.title = {
        $regex: req.query.title,
        $options: 'i'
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

    const items = await Item.find(filters).populate('user', 'name email');

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const getSingleItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      "user",
      "name email",
    );
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateItem = async (req, res) => {
  try {
    let item = await Item.findById(req.params.id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    if (item.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({
          success: false,
          message: "Not authorized to update this item",
        });
    }
    item = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    if (item.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({
          success: false,
          message: "Not authorized to delete this item",
        });
    }
    await item.deleteOne();
    res.status(200).json({ success: true, data: {} });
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
};
