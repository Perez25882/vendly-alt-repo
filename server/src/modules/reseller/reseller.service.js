const Reseller = require('./reseller.model');
const ResellerProduct = require('./resellerProductPrice.model');
const Client = require('../client/client.model');
const Product = require('../product/product.model');
const Order = require('../order/order.model');
const ApiError = require('../../utils/ApiError');
const { generateSlug, paginate, paginatedResponse } = require('../../utils/helpers');
const { RESELLER_STATUS, ORDER_STATUS, PRODUCT_STATUS } = require('../../config/constants');

/**
 * Reseller Service — profiles, client linking, custom pricing, earnings.
 */

const joinClient = async (userId, vendorCode) => {
  const client = await Client.findOne({ vendorCode });
  if (!client) throw ApiError.notFound('Invalid vendor code');

  let reseller = await Reseller.findOne({ userId });

  if (!reseller) {
    // First time — create reseller profile
    const User = require('../auth/auth.model');
    const user = await User.findById(userId);
    const slug = generateSlug(user.fullName);

    reseller = await Reseller.create({
      userId,
      clientIds: [client._id],
      storefrontSlug: `${slug}-${Date.now().toString(36)}`,
      storefrontUrl: '',
      status: client.requiresResellerApproval ? RESELLER_STATUS.PENDING : RESELLER_STATUS.ACTIVE,
    });

    reseller.storefrontUrl = `vendly.io/s/${reseller.storefrontSlug}`;
    await reseller.save();
  } else {
    // Already a reseller — link to new client
    if (reseller.clientIds.some((id) => id.equals(client._id))) {
      throw ApiError.conflict('You are already linked to this client');
    }
    reseller.clientIds.push(client._id);
    await reseller.save();
  }

  return reseller;
};

const getProfile = async (resellerIdOrUserId, byUserId = false) => {
  const query = byUserId ? { userId: resellerIdOrUserId } : { _id: resellerIdOrUserId };
  const reseller = await Reseller.findOne(query)
    .populate('userId', 'fullName email phone avatar')
    .populate('clientIds', 'businessName logo slug');
  if (!reseller) throw ApiError.notFound('Reseller profile not found');
  return reseller;
};

const getBySlug = async (slug) => {
  const reseller = await Reseller.findOne({ storefrontSlug: slug })
    .populate('userId', 'fullName email avatar')
    .populate('clientIds', 'businessName logo slug brandColors bannerImage');
  if (!reseller) throw ApiError.notFound('Reseller not found');
  return reseller;
};

const updateProfile = async (userId, data) => {
  const allowedFields = ['photo', 'bio'];
  const updates = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) updates[field] = data[field];
  }

  const reseller = await Reseller.findOneAndUpdate({ userId }, updates, {
    new: true,
    runValidators: true,
  });
  if (!reseller) throw ApiError.notFound('Reseller profile not found');
  return reseller;
};

const getAvailableProducts = async (userId, clientId) => {
  const reseller = await Reseller.findOne({ userId });
  if (!reseller) throw ApiError.notFound('Reseller profile not found');

  if (!reseller.clientIds.some((id) => id.toString() === clientId)) {
    throw ApiError.forbidden('You are not linked to this client');
  }

  const products = await Product.find({
    clientId,
    status: PRODUCT_STATUS.ACTIVE,
  }).lean();

  // Attach reseller's custom prices if they exist
  const resellerProducts = await ResellerProduct.find({
    resellerId: reseller._id,
    productId: { $in: products.map((p) => p._id) },
  }).lean();

  const priceMap = new Map(resellerProducts.map((rp) => [rp.productId.toString(), rp]));

  return products.map((p) => ({
    ...p,
    availableStock: p.stock - p.reservedStock,
    resellerConfig: priceMap.get(p._id.toString()) || null,
  }));
};

const setCustomPrice = async (userId, productId, price) => {
  const reseller = await Reseller.findOne({ userId });
  if (!reseller) throw ApiError.notFound('Reseller profile not found');

  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound('Product not found');

  if (price < product.basePrice) {
    throw ApiError.badRequest(`Price must be at least GHS ${product.basePrice} (base price)`);
  }

  // Verify reseller is linked to this product's client
  if (!reseller.clientIds.some((id) => id.equals(product.clientId))) {
    throw ApiError.forbidden('You are not linked to this product\'s client');
  }

  const resellerProduct = await ResellerProduct.findOneAndUpdate(
    { resellerId: reseller._id, productId },
    {
      resellerId: reseller._id,
      productId,
      clientId: product.clientId,
      customPrice: price,
      isListed: true,
    },
    { upsert: true, new: true, runValidators: true }
  );

  return resellerProduct;
};

const getStorefrontProducts = async (slug) => {
  const reseller = await Reseller.findOne({ storefrontSlug: slug });
  if (!reseller) throw ApiError.notFound('Reseller storefront not found');

  const resellerProducts = await ResellerProduct.find({
    resellerId: reseller._id,
    isListed: true,
  }).populate({
    path: 'productId',
    match: { status: PRODUCT_STATUS.ACTIVE },
  });

  return resellerProducts
    .filter((rp) => rp.productId) // Filter out products that are no longer active
    .map((rp) => ({
      _id: rp.productId._id,
      name: rp.productId.name,
      description: rp.productId.description,
      images: rp.productId.images,
      category: rp.productId.category,
      variants: rp.productId.variants,
      basePrice: rp.productId.basePrice,
      sellingPrice: rp.customPrice,
      margin: rp.customPrice - rp.productId.basePrice,
      availableStock: rp.productId.stock - rp.productId.reservedStock,
      resellerProductId: rp._id,
    }));
};

const getEarnings = async (userId, query) => {
  const reseller = await Reseller.findOne({ userId });
  if (!reseller) throw ApiError.notFound('Reseller profile not found');

  const matchStage = { resellerId: reseller._id, status: ORDER_STATUS.SUCCESS };
  if (query.from || query.to) {
    matchStage.createdAt = {};
    if (query.from) matchStage.createdAt.$gte = new Date(query.from);
    if (query.to) matchStage.createdAt.$lte = new Date(query.to);
  }

  const [earnings, totals] = await Promise.all([
    Order.aggregate([
      { $match: matchStage },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          totalSold: { $sum: '$items.quantity' },
          totalEarned: {
            $sum: {
              $multiply: [
                { $subtract: ['$items.unitPrice', '$items.basePrice'] },
                '$items.quantity',
              ],
            },
          },
        },
      },
      { $sort: { totalEarned: -1 } },
    ]),
    Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          total: { $sum: '$resellerMargin' },
          pending: {
            $sum: {
              $cond: [{ $eq: ['$fulfilmentStatus', 'delivered'] }, 0, '$resellerMargin'],
            },
          },
          released: {
            $sum: {
              $cond: [{ $eq: ['$fulfilmentStatus', 'delivered'] }, '$resellerMargin', 0],
            },
          },
        },
      },
    ]),
  ]);

  const summary = totals[0] || { total: 0, pending: 0, released: 0 };

  return { perProduct: earnings, summary };
};

const getDashboardMetrics = async (userId) => {
  const reseller = await Reseller.findOne({ userId });
  if (!reseller) throw ApiError.notFound('Reseller profile not found');

  const [orderStats, clientCount] = await Promise.all([
    Order.aggregate([
      { $match: { resellerId: reseller._id, status: ORDER_STATUS.SUCCESS } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalEarnings: { $sum: '$resellerMargin' },
          totalGMV: { $sum: '$totalAmount' },
        },
      },
    ]),
    reseller.clientIds.length,
  ]);

  const stats = orderStats[0] || { totalOrders: 0, totalEarnings: 0, totalGMV: 0 };

  return {
    ...stats,
    totalClients: clientCount,
    storefrontUrl: reseller.storefrontUrl,
  };
};

const getClients = async (userId) => {
  const reseller = await Reseller.findOne({ userId }).populate(
    'clientIds',
    'businessName logo slug category status'
  );
  if (!reseller) throw ApiError.notFound('Reseller profile not found');
  return reseller.clientIds;
};

module.exports = {
  joinClient,
  getProfile,
  getBySlug,
  updateProfile,
  getAvailableProducts,
  setCustomPrice,
  getStorefrontProducts,
  getEarnings,
  getDashboardMetrics,
  getClients,
};
