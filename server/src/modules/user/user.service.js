const User = require('../auth/auth.model');
const ApiError = require('../../utils/ApiError');

/**
 * User Service — profile management and password changes.
 */

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user;
};

const updateProfile = async (userId, data) => {
  const allowedFields = ['fullName', 'phone', 'avatar'];
  const updates = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) updates[field] = data[field];
  }

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw ApiError.notFound('User not found');
  return user;
};

const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw ApiError.notFound('User not found');

  if (!user.password) {
    throw ApiError.badRequest('This account uses Google sign-in. Password change is not available.');
  }

  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) {
    throw ApiError.unauthorized('Current password is incorrect');
  }

  user.password = newPassword;
  user.refreshToken = ''; // Force re-login on all devices
  await user.save();

  return { message: 'Password changed successfully. Please log in again.' };
};

module.exports = { getProfile, updateProfile, changePassword };
