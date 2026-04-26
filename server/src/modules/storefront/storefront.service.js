const Storefront = require('./storefront.model');
const Reseller = require('../reseller/reseller.model');
const Client = require('../client/client.model');
const ResellerProduct = require('../reseller/resellerProductPrice.model');
const Product = require('../product/product.model');
const ApiError = require('../../utils/ApiError');
const { PRODUCT_STATUS } = require('../../config/constants');

/**
 * Storefront Service — public storefront data, customization, checkout data.
 */

const getStorefront = async (slug) => {
  const reseller = await Reseller.findOne({ storefrontSlug: slug })
    .populate('userId', 'fullName avatar');
  if (!reseller) throw ApiError.notFound('Storefront not found');

  // Get all clients this reseller works with
  const clients = await Client.find({ _id: { $in: reseller.clientIds } })
    .select('businessName logo brandColors bannerImage slug');

  // Get reseller's listed products with full product details
  const resellerProducts = await ResellerProduct.find({
    resellerId: reseller._id,
    isListed: true,
  }).populate({
    path: 'productId',
    match: { status: PRODUCT_STATUS.ACTIVE },
    select: 'name description images category variants basePrice stock reservedStock slug',
  });

  const products = resellerProducts
    .filter((rp) => rp.productId)
    .map((rp) => ({
      _id: rp.productId._id,
      name: rp.productId.name,
      description: rp.productId.description,
      images: rp.productId.images,
      category: rp.productId.category,
      variants: rp.productId.variants,
      sellingPrice: rp.customPrice,
      availableStock: rp.productId.stock - rp.productId.reservedStock,
      slug: rp.productId.slug,
      clientId: rp.clientId,
    }));

  // Get storefront customization
  const storefrontConfig = await Storefront.findOne({ resellerId: reseller._id });

  return {
    reseller: {
      _id: reseller._id,
      name: reseller.userId.fullName,
      avatar: reseller.userId.avatar,
      photo: reseller.photo,
      bio: reseller.bio,
      slug: reseller.storefrontSlug,
    },
    clients,
    products,
    customSettings: storefrontConfig?.customSettings || null,
  };
};

const updateCustomization = async (userId, settings) => {
  const reseller = await Reseller.findOne({ userId });
  if (!reseller) throw ApiError.notFound('Reseller profile not found');

  // Use the first client if no specific clientId is provided
  const clientId = settings.clientId || reseller.clientIds[0];
  if (!clientId) throw ApiError.badRequest('No client linked');

  const storefront = await Storefront.findOneAndUpdate(
    { resellerId: reseller._id, clientId },
    {
      resellerId: reseller._id,
      clientId,
      customSettings: settings,
      isPublished: settings.isPublished !== undefined ? settings.isPublished : true,
    },
    { upsert: true, new: true, runValidators: true }
  );

  return storefront;
};

const getCheckoutData = async (slug, productId) => {
  const reseller = await Reseller.findOne({ storefrontSlug: slug })
    .populate('userId', 'fullName');
  if (!reseller) throw ApiError.notFound('Storefront not found');

  const resellerProduct = await ResellerProduct.findOne({
    resellerId: reseller._id,
    productId,
    isListed: true,
  }).populate({
    path: 'productId',
    match: { status: PRODUCT_STATUS.ACTIVE },
  });

  if (!resellerProduct || !resellerProduct.productId) {
    throw ApiError.notFound('Product not available on this storefront');
  }

  const client = await Client.findById(resellerProduct.clientId)
    .select('businessName logo brandColors');

  return {
    product: {
      _id: resellerProduct.productId._id,
      name: resellerProduct.productId.name,
      description: resellerProduct.productId.description,
      images: resellerProduct.productId.images,
      variants: resellerProduct.productId.variants,
      sellingPrice: resellerProduct.customPrice,
      availableStock: resellerProduct.productId.stock - resellerProduct.productId.reservedStock,
    },
    reseller: {
      _id: reseller._id,
      name: reseller.userId.fullName,
      slug: reseller.storefrontSlug,
    },
    client,
  };
};

module.exports = { getStorefront, updateCustomization, getCheckoutData };
