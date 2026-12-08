const Claim = require('../models/Claim');
const Item = require('../models/Item');

// A Student submits a claim for a Found item.
const createClaim = async (req, res) => {
  try {
    const { itemId, description } = req.body;

    if (!itemId || !description || !description.trim()) {
      return res.status(400).json({
        message: 'Item and explanation are required.',
      });
    }

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    if (item.type !== 'Found') {
      return res.status(400).json({
        message: 'You can only claim Found items.',
      });
    }

    if (item.status !== 'Active') {
      return res.status(400).json({
        message: 'This item is no longer available.',
      });
    }

    if (item.user.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'You cannot claim an item you reported yourself.',
      });
    }

    const existingClaim = await Claim.findOne({
      item: itemId,
      student: req.user._id,
      status: { $in: ['Under Review', 'Approved'] },
    });

    if (existingClaim) {
      return res.status(400).json({
        message: 'You already have an active claim for this item.',
      });
    }

    const claim = await Claim.create({
      item: itemId,
      student: req.user._id,
      description: description.trim(),
    });

    res.status(201).json({
      message: 'Claim submitted successfully.',
      data: claim,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to submit claim.',
      error: error.message,
    });
  }
};

// A Student sees only their own claims.
const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ student: req.user._id })
      .populate('item')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: claims.length,
      data: claims,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to load your claims.',
      error: error.message,
    });
  }
};

// Staff members see all claims.
const getAllClaims = async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('item')
      .populate('student', 'name email isBlocked blockedReason')
      .populate('reviewedBy', 'name email')
      .populate('returnedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: claims.length,
      data: claims,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to load claims.',
      error: error.message,
    });
  }
};

// Staff approves or rejects a claim.
const reviewClaim = async (req, res) => {
  try {
    const { status, staffNote } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be Approved or Rejected.',
      });
    }

    const claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found.' });
    }

    if (claim.status !== 'Under Review') {
      return res.status(400).json({
        message: 'This claim has already been reviewed.',
      });
    }

    if (status === 'Approved') {
      const item = await Item.findById(claim.item);

      if (!item || item.status !== 'Active') {
        return res.status(400).json({
          message: 'This item is no longer available for approval.',
        });
      }

      item.status = 'Claimed';
      await item.save();

      // Close other pending requests for the same item.
      await Claim.updateMany(
        {
          item: claim.item,
          _id: { $ne: claim._id },
          status: 'Under Review',
        },
        {
          status: 'Rejected',
          staffNote: 'Another claim for this item was approved.',
          reviewedBy: req.user._id,
        }
      );
    }

    claim.status = status;
    claim.staffNote = staffNote ? staffNote.trim() : '';
    claim.reviewedBy = req.user._id;
    await claim.save();

    const updatedClaim = await Claim.findById(claim._id)
      .populate('item')
      .populate('student', 'name email isBlocked blockedReason')
      .populate('reviewedBy', 'name email');

    res.status(200).json({
      message: `Claim ${status.toLowerCase()} successfully.`,
      data: updatedClaim,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to review claim.',
      error: error.message,
    });
  }
};

// Staff confirms that the Student collected the item.
const markClaimReturned = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found.' });
    }

    if (claim.status !== 'Approved') {
      return res.status(400).json({
        message: 'Only approved claims can be marked as returned.',
      });
    }

    const item = await Item.findById(claim.item);

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    item.status = 'Returned';
    await item.save();

    claim.status = 'Returned';
    claim.returnedBy = req.user._id;
    claim.returnedAt = new Date();
    await claim.save();

    const updatedClaim = await Claim.findById(claim._id)
      .populate('item')
      .populate('student', 'name email isBlocked blockedReason')
      .populate('returnedBy', 'name email');

    res.status(200).json({
      message: 'Item marked as returned successfully.',
      data: updatedClaim,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to confirm item return.',
      error: error.message,
    });
  }
};

module.exports = {
  createClaim,
  getMyClaims,
  getAllClaims,
  reviewClaim,
  markClaimReturned,
};
