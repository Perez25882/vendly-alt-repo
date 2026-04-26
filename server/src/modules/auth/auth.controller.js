const authService = require('./auth.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const env = require('../../config/env');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.register(req.body);
  res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
  ApiResponse.created({ user, accessToken }, 'Account created successfully').send(res);
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body.email, req.body.password);
  res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
  ApiResponse.ok({ user, accessToken }, 'Logged in successfully').send(res);
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  const { accessToken, refreshToken } = await authService.refreshTokens(token);
  res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
  ApiResponse.ok({ accessToken }, 'Tokens refreshed').send(res);
});

const googleAuth = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.googleAuth(req.body);
  res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
  ApiResponse.ok({ user, accessToken }, 'Google auth successful').send(res);
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  res.clearCookie('refreshToken', COOKIE_OPTIONS);
  ApiResponse.ok(null, 'Logged out successfully').send(res);
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  ApiResponse.ok(result).send(res);
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body.token, req.body.password);
  ApiResponse.ok(result).send(res);
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user._id);
  ApiResponse.ok(user).send(res);
});

module.exports = { register, login, refresh, googleAuth, logout, forgotPassword, resetPassword, getMe };
