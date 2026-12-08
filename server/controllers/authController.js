const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const createToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

const getUserData = (user) => {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || '',
    role: user.role,
    canManageStaff: user.canManageStaff,
    mustChangePassword: user.mustChangePassword,
    isBlocked: user.isBlocked,
  };
};

// Public registration always creates a Student account.
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide name, email and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: 'This email is already registered.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'student',
      canManageStaff: false,
      mustChangePassword: false,
      isBlocked: false,
    });

    res.status(201).json({
      ...getUserData(user),
      token: createToken(user),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to register account.',
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter email and password.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid credentials.',
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: 'This account has been blocked. Please contact the campus staff.',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(400).json({
        message: 'Invalid credentials.',
      });
    }

    res.status(200).json({
      ...getUserData(user),
      token: createToken(user),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to login.',
      error: error.message,
    });
  }
};

// New Staff members must change their temporary password here.
const updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'Please choose an image to upload.',
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.profileImage = req.file.filename;
    await user.save();

    res.status(200).json({
      message: 'Profile picture updated successfully.',
      data: getUserData(user),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update profile picture.',
      error: error.message,
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Please enter your current and new password.',
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters.',
      });
    }

    const user = await User.findById(req.user._id);
    const passwordMatches = await bcrypt.compare(currentPassword, user.password);

    if (!passwordMatches) {
      return res.status(400).json({
        message: 'Current password is incorrect.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: 'New password must be different from the temporary password.',
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.mustChangePassword = false;
    await user.save();

    res.status(200).json({
      message: 'Password changed successfully.',
      data: getUserData(user),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to change password.',
      error: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  changePassword,
  updateProfilePicture,
};
