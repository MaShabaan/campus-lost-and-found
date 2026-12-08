const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.ObjectId,
      ref: 'Item',
      required: true,
    },
    student: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Please explain why this item belongs to you'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Under Review', 'Approved', 'Rejected', 'Returned'],
      default: 'Under Review',
    },
    staffNote: {
      type: String,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      default: null,
    },
    returnedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      default: null,
    },
    returnedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Claim', claimSchema);
