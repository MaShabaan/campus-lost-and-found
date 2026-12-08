const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Show Staff accounts to the main Staff manager only.
const getStaffMembers = async (req, res) => {
  try {
    const staffMembers = await User.find({ role: 'staff' })
      .select('name email role canManageStaff mustChangePassword isBlocked createdAt')
      .sort({ createdAt: 1 });

    res.status(200).json({
      count: staffMembers.length,
      data: staffMembers,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to load Staff accounts.',
      error: error.message,
    });
  }
};

// Only the main Staff manager can create another Staff account.
const createStaff = async (req, res) => {
  try {
    const { name, email, temporaryPassword } = req.body;

    if (!name || !email || !temporaryPassword) {
      return res.status(400).json({
        message: 'Name, email and temporary password are required.',
      });
    }

    if (temporaryPassword.length < 8) {
      return res.status(400).json({
        message: 'Temporary password must be at least 8 characters.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: 'This email is already registered.',
      });
    }

    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    const staff = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'staff',
      canManageStaff: false,
      mustChangePassword: true,
      isBlocked: false,
    });

    res.status(201).json({
      message: 'Staff member created successfully.',
      data: {
        _id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        canManageStaff: staff.canManageStaff,
        mustChangePassword: staff.mustChangePassword,
        createdAt: staff.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This email is already registered.',
      });
    }

    res.status(500).json({
      message: 'Unable to create Staff account.',
      error: error.message,
    });
  }
};

// Staff can block a Student when there is a valid reason.
const blockStudent = async (req, res) => {
  try {
    const { reason } = req.body;
    const student = await User.findById(req.params.userId);

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        message: 'Student account not found.',
      });
    }

    student.isBlocked = true;
    student.blockedReason = reason ? reason.trim() : 'Blocked by Staff.';
    await student.save();

    res.status(200).json({
      message: 'Student account blocked successfully.',
      data: {
        _id: student._id,
        name: student.name,
        email: student.email,
        isBlocked: student.isBlocked,
        blockedReason: student.blockedReason,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to block Student account.',
      error: error.message,
    });
  }
};

const unblockStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.userId);

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        message: 'Student account not found.',
      });
    }

    student.isBlocked = false;
    student.blockedReason = '';
    await student.save();

    res.status(200).json({
      message: 'Student account unblocked successfully.',
      data: {
        _id: student._id,
        name: student.name,
        email: student.email,
        isBlocked: student.isBlocked,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to unblock Student account.',
      error: error.message,
    });
  }
};

module.exports = {
  getStaffMembers,
  createStaff,
  blockStudent,
  unblockStudent,
};
