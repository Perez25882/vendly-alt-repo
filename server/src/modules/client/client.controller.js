const clientService = require('./client.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const createProfile = asyncHandler(async (req, res) => {
  const client = await clientService.createProfile(req.user._id, req.body);
  ApiResponse.created(client, 'Client profile created').send(res);
});

const getProfile = asyncHandler(async (req, res) => {
  const client = await clientService.getProfile(req.user._id, true);
  ApiResponse.ok(client).send(res);
});

const getBySlug = asyncHandler(async (req, res) => {
  const client = await clientService.getBySlug(req.params.slug);
  ApiResponse.ok(client).send(res);
});

const updateProfile = asyncHandler(async (req, res) => {
  const client = await clientService.updateProfile(req.user._id, req.body);
  ApiResponse.ok(client, 'Profile updated').send(res);
});

const updateBranding = asyncHandler(async (req, res) => {
  const client = await clientService.updateBranding(req.user._id, req.body, req.files);
  ApiResponse.ok(client, 'Branding updated').send(res);
});

const updateStorefrontSettings = asyncHandler(async (req, res) => {
  const client = await clientService.updateStorefrontSettings(req.user._id, req.body);
  ApiResponse.ok(client, 'Storefront settings updated').send(res);
});

const getResellers = asyncHandler(async (req, res) => {
  const result = await clientService.getResellers(req.user._id, req.query);
  ApiResponse.ok(result).send(res);
});

const approveReseller = asyncHandler(async (req, res) => {
  const reseller = await clientService.approveReseller(req.user._id, req.params.id);
  ApiResponse.ok(reseller, 'Reseller approved').send(res);
});

const removeReseller = asyncHandler(async (req, res) => {
  const result = await clientService.removeReseller(req.user._id, req.params.id);
  ApiResponse.ok(result).send(res);
});

const getInviteLink = asyncHandler(async (req, res) => {
  const result = await clientService.generateInviteLink(req.user._id);
  ApiResponse.ok(result).send(res);
});

const getDashboardMetrics = asyncHandler(async (req, res) => {
  const metrics = await clientService.getDashboardMetrics(req.user._id);
  ApiResponse.ok(metrics).send(res);
});

const getEarnings = asyncHandler(async (req, res) => {
  const earnings = await clientService.getEarnings(req.user._id, req.query);
  ApiResponse.ok(earnings).send(res);
});

module.exports = {
  createProfile, getProfile, getBySlug, updateProfile, updateBranding,
  updateStorefrontSettings,
  getResellers, approveReseller, removeReseller, getInviteLink,
  getDashboardMetrics, getEarnings,
};
