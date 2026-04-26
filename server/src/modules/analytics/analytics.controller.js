const analyticsService = require('./analytics.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const getPlatformOverview = asyncHandler(async (req, res) => {
  const data = await analyticsService.getPlatformOverview();
  ApiResponse.ok(data).send(res);
});

const getGrowthData = asyncHandler(async (req, res) => {
  const data = await analyticsService.getGrowthData(req.query.period);
  ApiResponse.ok(data).send(res);
});

const getTopClients = asyncHandler(async (req, res) => {
  const data = await analyticsService.getTopClients(parseInt(req.query.limit, 10) || 10);
  ApiResponse.ok(data).send(res);
});

const getTopResellers = asyncHandler(async (req, res) => {
  const data = await analyticsService.getTopResellers(parseInt(req.query.limit, 10) || 10);
  ApiResponse.ok(data).send(res);
});

const getAuditLogs = asyncHandler(async (req, res) => {
  const data = await analyticsService.getAuditLogs(req.query);
  ApiResponse.ok(data).send(res);
});

const getSalesData = asyncHandler(async (req, res) => {
  const data = await analyticsService.getSalesData(req.user._id, req.user.role, req.query.period);
  ApiResponse.ok(data).send(res);
});

const getRevenueBreakdown = asyncHandler(async (req, res) => {
  const data = await analyticsService.getRevenueBreakdown();
  ApiResponse.ok(data).send(res);
});

module.exports = {
  getPlatformOverview, getGrowthData, getTopClients, getTopResellers,
  getAuditLogs, getSalesData, getRevenueBreakdown,
};
