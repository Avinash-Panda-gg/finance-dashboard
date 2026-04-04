const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// GET /api/users (admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    return successResponse(res, 'Users fetched', users);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/users/:id (admin only)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, 'User fetched', user);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// PUT /api/users/:id (admin only)
const updateUser = async (req, res) => {
  try {
    const { role, status } = req.body;
    const allowed = {};

    if (role) {
      if (!['viewer', 'analyst', 'admin'].includes(role)) {
        return errorResponse(res, 'Invalid role', 400);
      }
      allowed.role = role;
    }

    if (status) {
      if (!['active', 'inactive'].includes(status)) {
        return errorResponse(res, 'Invalid status', 400);
      }
      allowed.status = status;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      allowed,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, 'User updated', user);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// DELETE /api/users/:id (admin only)
const deleteUser = async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.user._id.toString()) {
      return errorResponse(res, 'You cannot delete your own account', 400);
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, 'User deleted');
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };