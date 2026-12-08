const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  if (
    !req.headers.authorization ||
    !req.headers.authorization.startsWith('Bearer ')
  ) {
    return res.status(401).json({
      message: 'Not authorized, no token',
    });
  }

  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        message: 'User not found',
      });
    }

    if (req.user.isBlocked) {
      return res.status(403).json({
        message: 'Your account has been blocked.',
      });
    }

    // A new Staff member can only use the change-password endpoint
    // until the temporary password has been changed.
    const currentPath = req.originalUrl.split('?')[0];
    const isChangePasswordPage = currentPath === '/api/auth/change-password';

    if (req.user.mustChangePassword && !isChangePasswordPage) {
      return res.status(403).json({
        code: 'PASSWORD_CHANGE_REQUIRED',
        message: 'You must change your temporary password first.',
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Not authorized, token failed',
    });
  }
};

const studentOnly = (req, res, next) => {
  if (req.user && req.user.role === 'student') {
    return next();
  }

  return res.status(403).json({
    message: 'Student access only.',
  });
};

const staffOnly = (req, res, next) => {
  if (req.user && req.user.role === 'staff') {
    return next();
  }

  return res.status(403).json({
    message: 'Staff access only.',
  });
};

const staffManagerOnly = (req, res, next) => {
  if (
    req.user &&
    req.user.role === 'staff' &&
    req.user.canManageStaff === true
  ) {
    return next();
  }

  return res.status(403).json({
    message: 'Only the main Staff manager can manage Staff accounts.',
  });
};

module.exports = {
  protect,
  studentOnly,
  staffOnly,
  staffManagerOnly,
};
