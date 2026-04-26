const userService = require('./user.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user._id);
  ApiResponse.ok(user).send(res);
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  ApiResponse.ok(user, 'Profile updated').send(res);
});

const changePassword = asyncHandler(async (req, res) => {
  const result = await userService.changePassword(req.user._id, req.body.oldPassword, req.body.newPassword);
  ApiResponse.ok(result).send(res);
});

module.exports = { getProfile, updateProfile, changePassword };
