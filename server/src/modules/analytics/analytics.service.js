const Order = require('../order/order.model');
const User = require('../auth/auth.model');
const Client = require('../client/client.model');
const Reseller = require('../reseller/reseller.model');
const Product = require('../product/product.model');
const Payout = require('../payout/payout.model');
const { ORDER_STATUS, ROLES } = require('../../config/constants');
const { paginate, paginatedResponse } = require('../../utils/helpers');

/**
 * Analytics Service — platform-wide metrics, growth data, leaderboards, audit.
 */

const getPlatformOverview = async () => {
  const [userCounts, orderStats, productCount, payoutStats] = await Promise.all([
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { status: ORDER_STATUS.SUCCESS } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalGMV: { $sum: '$totalAmount' },
          totalPlatformFees: { $sum: '$platformFee' },
          totalClientRevenue: { $sum: '$baseAmount' },
          totalResellerMargin: { $sum: '$resellerMargin' },
        },
      },
    ]),
    Product.countDocuments(),
    Payout.aggregate([
      { $match: { status: 'pending' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
    ]),
  ]);

  const users = {};
  for (const u of userCounts) users[u._id] = u.count;

  const stats = orderStats[0] || {
    totalOrders: 0, totalGMV: 0, totalPlatformFees: 0,
    totalClientRevenue: 0, totalResellerMargin: 0,
  };
  const pending = payoutStats[0] || { count: 0, amount: 0 };

  return {
    users: {
      clients: users.client || 0,
      resellers: users.reseller || 0,
      owners: users.owner || 0,
    },
    orders: stats,
    products: productCount,
    pendingPayouts: pending,
  };
};

const getGrowthData = async (period = '30d') => {
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const data = await Order.aggregate([
    { $match: { status: ORDER_STATUS.SUCCESS, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        orders: { $sum: 1 },
        gmv: { $sum: '$totalAmount' },
        fees: { $sum: '$platformFee' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return data.map((d) => ({
    date: d._id,
    orders: d.orders,
    gmv: d.gmv,
    fees: d.fees,
  }));
};

const getTopClients = async (limit = 10) => {
  const clients = await Order.aggregate([
    { $match: { status: ORDER_STATUS.SUCCESS } },
    {
      $group: {
        _id: '$clientId',
        totalGMV: { $sum: '$totalAmount' },
        totalOrders: { $sum: 1 },
      },
    },
    { $sort: { totalGMV: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'clients',
        localField: '_id',
        foreignField: '_id',
        as: 'client',
      },
    },
    { $unwind: '$client' },
    {
      $project: {
        businessName: '$client.businessName',
        logo: '$client.logo',
        totalGMV: 1,
        totalOrders: 1,
      },
    },
  ]);

  return clients;
};

const getTopResellers = async (limit = 10) => {
  const resellers = await Order.aggregate([
    { $match: { status: ORDER_STATUS.SUCCESS } },
    {
      $group: {
        _id: '$resellerId',
        totalEarnings: { $sum: '$resellerMargin' },
        totalOrders: { $sum: 1 },
        totalGMV: { $sum: '$totalAmount' },
      },
    },
    { $sort: { totalEarnings: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'resellers',
        localField: '_id',
        foreignField: '_id',
        as: 'reseller',
      },
    },
    { $unwind: '$reseller' },
    {
      $lookup: {
        from: 'users',
        localField: 'reseller.userId',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        name: '$user.fullName',
        slug: '$reseller.storefrontSlug',
        totalEarnings: 1,
        totalOrders: 1,
        totalGMV: 1,
      },
    },
  ]);

  return resellers;
};

const getAuditLogs = async (query) => {
  // In a real system, you'd have a separate AuditLog model
  // For now, aggregate recent significant events from orders
  const { page, limit, skip } = paginate(query, 50);

  const [logs, total] = await Promise.all([
    Order.find()
      .select('orderNumber status totalAmount paystackRef createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .skip(skip).limit(limit)
      .lean(),
    Order.countDocuments(),
  ]);

  const auditLogs = logs.map((log) => ({
    time: log.updatedAt,
    action: `ORDER_${log.status.toUpperCase()}`,
    reference: log.orderNumber,
    amount: log.totalAmount,
    status: log.status,
  }));

  return paginatedResponse(auditLogs, total, { page, limit });
};

const getSalesData = async (userId, role, period = '7d') => {
  const days = period === '30d' ? 30 : 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  let match = { status: ORDER_STATUS.SUCCESS, createdAt: { $gte: since } };

  if (role === ROLES.CLIENT) {
    const client = await Client.findOne({ userId });
    if (client) match.clientId = client._id;
  } else if (role === ROLES.RESELLER) {
    const reseller = await Reseller.findOne({ userId });
    if (reseller) match.resellerId = reseller._id;
  }

  const data = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dayOfWeek: '$createdAt' },
        sales: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return data.map((d) => ({
    name: dayNames[d._id - 1],
    sales: d.sales,
    orders: d.count,
  }));
};

const getRevenueBreakdown = async () => {
  const breakdown = await Order.aggregate([
    { $match: { status: ORDER_STATUS.SUCCESS } },
    {
      $group: {
        _id: null,
        totalGMV: { $sum: '$totalAmount' },
        platformFees: { $sum: '$platformFee' },
        clientRevenue: { $sum: '$baseAmount' },
        resellerMargin: { $sum: '$resellerMargin' },
      },
    },
  ]);

  return breakdown[0] || { totalGMV: 0, platformFees: 0, clientRevenue: 0, resellerMargin: 0 };
};

module.exports = {
  getPlatformOverview,
  getGrowthData,
  getTopClients,
  getTopResellers,
  getAuditLogs,
  getSalesData,
  getRevenueBreakdown,
};
