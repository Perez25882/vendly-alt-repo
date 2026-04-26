const orderService = require('./order.service');
const Client = require('../client/client.model');
const Reseller = require('../reseller/reseller.model');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const getById = asyncHandler(async (req, res) => {
  const order = await orderService.getById(req.params.id);
  ApiResponse.ok(order).send(res);
});

const getClientOrders = asyncHandler(async (req, res) => {
  const client = await Client.findOne({ userId: req.user._id });
  const result = await orderService.getByClient(client._id, req.query);
  ApiResponse.ok(result).send(res);
});

const getResellerOrders = asyncHandler(async (req, res) => {
  const reseller = await Reseller.findOne({ userId: req.user._id });
  const result = await orderService.getByReseller(reseller._id, req.query);
  ApiResponse.ok(result).send(res);
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body.status);
  ApiResponse.ok(order, 'Order status updated').send(res);
});

const confirmFulfilment = asyncHandler(async (req, res) => {
  const order = await orderService.confirmFulfilment(req.params.id, req.user._id);
  ApiResponse.ok(order, 'Fulfilment confirmed').send(res);
});

const getOrderSplit = asyncHandler(async (req, res) => {
  const split = await orderService.getOrderSplit(req.params.id);
  ApiResponse.ok(split).send(res);
});

const getBuyerOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getBuyerOrders(req.params.email);
  ApiResponse.ok(orders).send(res);
});

module.exports = {
  getById, getClientOrders, getResellerOrders, updateStatus,
  confirmFulfilment, getOrderSplit, getBuyerOrders,
};
