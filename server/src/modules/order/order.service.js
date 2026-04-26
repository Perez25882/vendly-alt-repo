const Order = require('./order.model');
const ApiError = require('../../utils/ApiError');
const { paginate, paginatedResponse, generateOrderNumber } = require('../../utils/helpers');
const { ORDER_STATUS, FULFILMENT_STATUS } = require('../../config/constants');

/**
 * Order Service — CRUD, status management, fulfilment, split view.
 */

// Valid forward-only status transitions
const STATUS_TRANSITIONS = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.AWAITING_PAYMENT, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.AWAITING_PAYMENT]: [ORDER_STATUS.SUCCESS, ORDER_STATUS.FAILED, ORDER_STATUS.EXPIRED],
  [ORDER_STATUS.SUCCESS]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.REFUND_PENDING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.FAILED]: [],
  [ORDER_STATUS.EXPIRED]: [ORDER_STATUS.SUCCESS, ORDER_STATUS.REFUND_PENDING],
  [ORDER_STATUS.REFUND_PENDING]: [ORDER_STATUS.REFUND_COMPLETED],
  [ORDER_STATUS.REFUND_COMPLETED]: [],
  [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.SHIPPED],
  [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
};

const create = async (orderData) => {
  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    ...orderData,
  });
  return order;
};

const getById = async (orderId) => {
  const order = await Order.findById(orderId)
    .populate('resellerId', 'storefrontSlug storefrontUrl')
    .populate('clientId', 'businessName logo');
  if (!order) throw ApiError.notFound('Order not found');
  return order;
};

const getByPaystackRef = async (reference) => {
  const order = await Order.findOne({ paystackRef: reference });
  return order;
};

const getByClient = async (clientId, query) => {
  const { page, limit, skip, sort } = paginate(query);
  const filter = { clientId };

  if (query.status) filter.status = query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('resellerId', 'storefrontSlug')
      .sort(sort).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return paginatedResponse(orders, total, { page, limit });
};

const getByReseller = async (resellerId, query) => {
  const { page, limit, skip, sort } = paginate(query);
  const filter = { resellerId };

  if (query.status) filter.status = query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('clientId', 'businessName logo')
      .sort(sort).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return paginatedResponse(orders, total, { page, limit });
};

const updateStatus = async (orderId, newStatus) => {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound('Order not found');

  const allowedNext = STATUS_TRANSITIONS[order.status] || [];
  if (!allowedNext.includes(newStatus)) {
    throw ApiError.badRequest(
      `Cannot transition from '${order.status}' to '${newStatus}'. Allowed: ${allowedNext.join(', ') || 'none'}`
    );
  }

  order.status = newStatus;
  await order.save();
  return order;
};

const confirmFulfilment = async (orderId, userId) => {
  const order = await Order.findById(orderId).populate('clientId');
  if (!order) throw ApiError.notFound('Order not found');

  // Verify the caller owns this client
  if (order.clientId.userId.toString() !== userId.toString()) {
    throw ApiError.forbidden('You can only confirm fulfilment for your own orders');
  }

  if (order.status !== ORDER_STATUS.PROCESSING && order.status !== ORDER_STATUS.SUCCESS) {
    throw ApiError.badRequest('Order must be in processing or success status to confirm fulfilment');
  }

  order.fulfilmentStatus = FULFILMENT_STATUS.SHIPPED;
  if (order.status === ORDER_STATUS.SUCCESS) {
    order.status = ORDER_STATUS.PROCESSING;
  }
  await order.save();
  return order;
};

const getOrderSplit = async (orderId) => {
  const order = await Order.findById(orderId)
    .select('orderNumber totalAmount baseAmount resellerMargin platformFee status')
    .populate('clientId', 'businessName')
    .populate('resellerId', 'storefrontSlug');
  if (!order) throw ApiError.notFound('Order not found');

  return {
    orderNumber: order.orderNumber,
    totalAmount: order.totalAmount,
    clientAmount: order.baseAmount,
    resellerMargin: order.resellerMargin,
    platformFee: order.platformFee,
    client: order.clientId?.businessName,
    reseller: order.resellerId?.storefrontSlug,
    status: order.status,
  };
};

const getBuyerOrders = async (email) => {
  const orders = await Order.find({ 'buyer.email': email.toLowerCase() })
    .select('orderNumber items totalAmount status fulfilmentStatus createdAt')
    .sort({ createdAt: -1 })
    .limit(50);
  return orders;
};

const getRecentOrders = async (limit = 20) => {
  const orders = await Order.find()
    .populate('clientId', 'businessName')
    .populate('resellerId', 'storefrontSlug')
    .sort({ createdAt: -1 })
    .limit(limit);
  return orders;
};

module.exports = {
  create,
  getById,
  getByPaystackRef,
  getByClient,
  getByReseller,
  updateStatus,
  confirmFulfilment,
  getOrderSplit,
  getBuyerOrders,
  getRecentOrders,
};
