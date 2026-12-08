const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      enum: ['Electronics', 'Books', 'ID Cards', 'Keys', 'Wallets', 'Clothing', 'Other'],
    },
    type: {
      type: String,
      required: [true, 'Please specify if it is Lost or Found'],
      enum: ['Lost', 'Found'],
    },
    image: {
      type: String,
      default: 'no-photo.jpg',
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Claimed', 'Returned'],
      default: 'Active',
    },
    cart: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Item', itemSchema);