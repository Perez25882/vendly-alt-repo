const payoutService = require('./payout.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const requestPayout = asyncHandler(async (req, res) => {
  const { amount, method, accountDetails } = req.body;
  const userType = req.user.role === 'client' ? 'client' : 'reseller';
  const payout = await payoutService.requestPayout(req.user._id, userType, amount, method, accountDetails);
  ApiResponse.created(payout, 'Payout requested').send(res);
});

const getMyPayouts = asyncHandler(async (req, res) => {
  const result = await payoutService.getPayouts(req.user._id, req.query);
  ApiResponse.ok(result).send(res);
});

const getPendingPayouts = asyncHandler(async (req, res) => {
  const result = await payoutService.getPendingPayouts(req.query);
  ApiResponse.ok(result).send(res);
});

const processPayout = asyncHandler(async (req, res) => {
  const payout = await payoutService.processPayout(req.params.id);
  ApiResponse.ok(payout, 'Payout processed').send(res);
});

const getPayoutStats = asyncHandler(async (req, res) => {
  const stats = await payoutService.getPayoutStats();
  ApiResponse.ok(stats).send(res);
});

module.exports = { requestPayout, getMyPayouts, getPendingPayouts, processPayout, getPayoutStats };
