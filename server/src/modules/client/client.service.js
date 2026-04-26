const Client = require('./client.model');
const Reseller = require('../reseller/reseller.model');
const Order = require('../order/order.model');
const ApiError = require('../../utils/ApiError');
const { generateSlug, generateInviteCode, paginate, paginatedResponse } = require('../../utils/helpers');
const { uploadToCloudinary } = require('../../config/cloudinary');
const { ORDER_STATUS, RESELLER_STATUS } = require('../../config/constants');

/**
 * Client Service — business profile, resellers, earnings, and branding.
 */

const createProfile = async (userId, data) => {
  const existing = await Client.findOne({ userId });
  if (existing) throw ApiError.conflict('Client profile already exists');

  const slug = generateSlug(data.businessName);
  const vendorCode = generateInviteCode(); // Keeping the helper name the same, it just generates a string

  const client = await Client.create({
    userId,
    businessName: data.businessName,
    category: data.category,
    description: data.description || '',
    slug,
    platformUrl: `${slug}.vendly.io`,
    vendorCode,
  });

  return client;
};

const getProfile = async (clientIdOrUserId, byUserId = false) => {
  const query = byUserId ? { userId: clientIdOrUserId } : { _id: clientIdOrUserId };
  const client = await Client.findOne(query).populate('userId', 'fullName email phone avatar');
  if (!client) throw ApiError.notFound('Client profile not found');
  return client;
};

const getBySlug = async (slug) => {
  const client = await Client.findOne({ slug }).populate('userId', 'fullName email avatar');
  if (!client) throw ApiError.notFound('Client not found');
  return client;
};

const updateProfile = async (userId, data) => {
  const allowedFields = ['businessName', 'category', 'description', 'requiresResellerApproval'];
  const updates = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) updates[field] = data[field];
  }

  if (data.businessName) {
    updates.slug = generateSlug(data.businessName);
    updates.platformUrl = `${updates.slug}.vendly.io`;
  }

  const client = await Client.findOneAndUpdate({ userId }, updates, {
    new: true,
    runValidators: true,
  });
  if (!client) throw ApiError.notFound('Client profile not found');
  return client;
};

const updateBranding = async (userId, data, files) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  if (data.brandColors) {
    client.brandColors = { ...client.brandColors, ...data.brandColors };
  }

  if (files?.logo?.[0]) {
    const result = await uploadToCloudinary(files.logo[0].buffer, 'vendly/logos');
    client.logo = result.url;
  }
  if (files?.banner?.[0]) {
    const result = await uploadToCloudinary(files.banner[0].buffer, 'vendly/banners');
    client.bannerImage = result.url;
  }

  await client.save();
  return client;
};

const updateStorefrontSettings = async (userId, data) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  if (data.brandColors) client.storefront.brandColors = { ...client.storefront.brandColors, ...data.brandColors };
  if (data.typography) client.storefront.typography = { ...client.storefront.typography, ...data.typography };
  if (data.heroSection) client.storefront.heroSection = { ...client.storefront.heroSection, ...data.heroSection };
  if (data.theme) client.storefront.theme = data.theme;

  // We should also allow patching brandColors and bannerImage backwards compatibility if needed, but we migrated everything inside storefront schema.
  await client.save();
  return client;
};

const getResellers = async (userId, query) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const { page, limit, skip, sort } = paginate(query);
  const filter = { clientIds: client._id };

  if (query.status) filter.status = query.status;

  const [resellers, total] = await Promise.all([
    Reseller.find(filter).populate('userId', 'fullName email phone avatar').sort(sort).skip(skip).limit(limit),
    Reseller.countDocuments(filter),
  ]);

  return paginatedResponse(resellers, total, { page, limit });
};

const approveReseller = async (userId, resellerId) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const reseller = await Reseller.findOne({ _id: resellerId, clientIds: client._id });
  if (!reseller) throw ApiError.notFound('Reseller not found under this client');

  reseller.status = RESELLER_STATUS.ACTIVE;
  await reseller.save();
  return reseller;
};

const removeReseller = async (userId, resellerId) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const reseller = await Reseller.findOne({ _id: resellerId, clientIds: client._id });
  if (!reseller) throw ApiError.notFound('Reseller not found under this client');

  reseller.clientIds = reseller.clientIds.filter((id) => !id.equals(client._id));
  await reseller.save();
  return { message: 'Reseller removed from your business' };
};

const generateInviteLink = async (userId) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  client.vendorCode = generateInviteCode();
  await client.save();
  return { vendorCode: client.vendorCode, inviteUrl: `https://vendly.io/join?vendorCode=${client.vendorCode}` };
};

const getDashboardMetrics = async (userId) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const [resellerCount, orderStats] = await Promise.all([
    Reseller.countDocuments({ clientIds: client._id, status: RESELLER_STATUS.ACTIVE }),
    Order.aggregate([
      { $match: { clientId: client._id, status: ORDER_STATUS.SUCCESS } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$baseAmount' },
          totalGMV: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  const stats = orderStats[0] || { totalOrders: 0, totalRevenue: 0, totalGMV: 0 };

  return {
    totalRevenue: stats.totalRevenue,
    totalGMV: stats.totalGMV,
    totalOrders: stats.totalOrders,
    activeResellers: resellerCount,
    payoutBalance: client.totalEarnings,
  };
};

const getEarnings = async (userId, query) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const matchStage = { clientId: client._id, status: ORDER_STATUS.SUCCESS };

  if (query.from || query.to) {
    matchStage.createdAt = {};
    if (query.from) matchStage.createdAt.$gte = new Date(query.from);
    if (query.to) matchStage.createdAt.$lte = new Date(query.to);
  }

  const earnings = await Order.aggregate([
    { $match: matchStage },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        totalSold: { $sum: '$items.quantity' },
        totalEarned: { $sum: { $multiply: ['$items.basePrice', '$items.quantity'] } },
      },
    },
    { $sort: { totalEarned: -1 } },
  ]);

  return earnings;
};

module.exports = {
  createProfile,
  getProfile,
  getBySlug,
  updateProfile,
  updateBranding,
  getResellers,
  approveReseller,
  removeReseller,
  generateInviteLink,
  getDashboardMetrics,
  getEarnings,
  updateStorefrontSettings,
};
