const resellerService = require('./reseller.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const joinClient = asyncHandler(async (req, res) => {
  const reseller = await resellerService.joinClient(req.user._id, req.params.vendorCode);
  ApiResponse.created(reseller, 'Successfully joined client').send(res);
});

const getProfile = asyncHandler(async (req, res) => {
  const reseller = await resellerService.getProfile(req.user._id, true);
  ApiResponse.ok(reseller).send(res);
});

const updateProfile = asyncHandler(async (req, res) => {
  const reseller = await resellerService.updateProfile(req.user._id, req.body);
  ApiResponse.ok(reseller, 'Profile updated').send(res);
});

const getAvailableProducts = asyncHandler(async (req, res) => {
  const products = await resellerService.getAvailableProducts(req.user._id, req.params.clientId);
  ApiResponse.ok(products).send(res);
});

const setCustomPrice = asyncHandler(async (req, res) => {
  const result = await resellerService.setCustomPrice(req.user._id, req.body.productId, req.body.price);
  ApiResponse.ok(result, 'Price set').send(res);
});

const getEarnings = asyncHandler(async (req, res) => {
  const earnings = await resellerService.getEarnings(req.user._id, req.query);
  ApiResponse.ok(earnings).send(res);
});

const getDashboardMetrics = asyncHandler(async (req, res) => {
  const metrics = await resellerService.getDashboardMetrics(req.user._id);
  ApiResponse.ok(metrics).send(res);
});

const getClients = asyncHandler(async (req, res) => {
  const clients = await resellerService.getClients(req.user._id);
  ApiResponse.ok(clients).send(res);
});

const getStorefrontProducts = asyncHandler(async (req, res) => {
  const products = await resellerService.getStorefrontProducts(req.params.slug);
  ApiResponse.ok(products).send(res);
});

module.exports = {
  joinClient, getProfile, updateProfile, getAvailableProducts,
  setCustomPrice, getEarnings, getDashboardMetrics, getClients,
  getStorefrontProducts,
};
