const Product = require('./product.model');
const Client = require('../client/client.model');
const ApiError = require('../../utils/ApiError');
const { generateSlug, paginate, paginatedResponse } = require('../../utils/helpers');
const { uploadToCloudinary, deleteFromCloudinary } = require('../../config/cloudinary');
const { PRODUCT_STATUS } = require('../../config/constants');

/**
 * Product Service — CRUD, images, stock management, and atomic reservation ops.
 */

const create = async (userId, data, imageFiles = []) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  // Upload images to Cloudinary
  const images = [];
  for (const file of imageFiles) {
    const result = await uploadToCloudinary(file.buffer, 'vendly/products');
    images.push(result.url);
  }

  const product = await Product.create({
    clientId: client._id,
    name: data.name,
    description: data.description || '',
    images,
    basePrice: data.basePrice,
    stock: data.stock || 0,
    category: data.category,
    variants: data.variants ? JSON.parse(data.variants) : [],
    status: data.status || PRODUCT_STATUS.DRAFT,
    slug: generateSlug(data.name),
  });

  return product;
};

const getById = async (productId) => {
  const product = await Product.findById(productId).populate('clientId', 'businessName logo slug');
  if (!product) throw ApiError.notFound('Product not found');
  return product;
};

const getByClient = async (userId, query) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const { page, limit, skip, sort } = paginate(query);
  const filter = { clientId: client._id };

  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.search) {
    filter.$text = { $search: query.search };
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return paginatedResponse(products, total, { page, limit });
};

const update = async (productId, userId, data) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const product = await Product.findOne({ _id: productId, clientId: client._id });
  if (!product) throw ApiError.notFound('Product not found or not owned by you');

  const allowedFields = ['name', 'description', 'basePrice', 'category', 'variants', 'isNewArrival'];
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      product[field] = field === 'variants' && typeof data[field] === 'string'
        ? JSON.parse(data[field])
        : data[field];
    }
  }

  if (data.name) product.slug = generateSlug(data.name);

  await product.save();
  return product;
};

const updateImages = async (productId, userId, imageFiles) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const product = await Product.findOne({ _id: productId, clientId: client._id });
  if (!product) throw ApiError.notFound('Product not found or not owned by you');

  const newImages = [];
  for (const file of imageFiles) {
    const result = await uploadToCloudinary(file.buffer, 'vendly/products');
    newImages.push(result.url);
  }

  if (product.images.length + newImages.length > 10) {
    throw ApiError.badRequest('Cannot have more than 10 images per product');
  }

  product.images.push(...newImages);
  await product.save();
  return product;
};

const updateStock = async (productId, userId, quantity) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const product = await Product.findOneAndUpdate(
    { _id: productId, clientId: client._id },
    { stock: quantity },
    { new: true, runValidators: true }
  );
  if (!product) throw ApiError.notFound('Product not found or not owned by you');
  return product;
};

const updateStatus = async (productId, userId, status) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const product = await Product.findOneAndUpdate(
    { _id: productId, clientId: client._id },
    { status },
    { new: true, runValidators: true }
  );
  if (!product) throw ApiError.notFound('Product not found or not owned by you');
  return product;
};

const deleteProduct = async (productId, userId) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const product = await Product.findOneAndDelete({ _id: productId, clientId: client._id });
  if (!product) throw ApiError.notFound('Product not found or not owned by you');
  return { message: 'Product deleted successfully' };
};

const bulkCreate = async (userId, productsData) => {
  const client = await Client.findOne({ userId });
  if (!client) throw ApiError.notFound('Client profile not found');

  const products = productsData.map((p) => ({
    clientId: client._id,
    name: p.name,
    description: p.description || '',
    basePrice: parseFloat(p.basePrice),
    stock: parseInt(p.stock, 10) || 0,
    category: p.category,
    status: PRODUCT_STATUS.DRAFT,
    slug: generateSlug(p.name),
  }));

  const created = await Product.insertMany(products, { ordered: false });
  return { created: created.length, products: created };
};

const getPublicProducts = async (clientId, query) => {
  const { page, limit, skip, sort } = paginate(query);

  const filter = { clientId, status: PRODUCT_STATUS.ACTIVE };
  if (query.category) filter.category = query.category;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return paginatedResponse(products, total, { page, limit });
};

// ── Atomic Stock Operations (used by payment service) ────

/**
 * Reserve stock atomically. Fails if insufficient available stock.
 */
const reserveStock = async (productId, quantity, session = null) => {
  const opts = session ? { session } : {};
  const result = await Product.findOneAndUpdate(
    {
      _id: productId,
      $expr: { $gte: [{ $subtract: ['$stock', '$reservedStock'] }, quantity] },
    },
    { $inc: { reservedStock: quantity } },
    { new: true, ...opts }
  );
  if (!result) {
    throw ApiError.badRequest(`Insufficient stock for product ${productId}`);
  }
  return result;
};

/**
 * Release reserved stock atomically (cron expiry / failed payment).
 */
const releaseReservation = async (productId, quantity, session = null) => {
  const opts = session ? { session } : {};
  await Product.updateOne(
    { _id: productId, reservedStock: { $gte: quantity } },
    { $inc: { reservedStock: -quantity } },
    opts
  );
};

/**
 * Commit reservation — convert reserved stock to sold (payment success).
 */
const commitReservation = async (productId, quantity, session = null) => {
  const opts = session ? { session } : {};
  const result = await Product.findOneAndUpdate(
    { _id: productId, stock: { $gte: quantity }, reservedStock: { $gte: quantity } },
    { $inc: { stock: -quantity, reservedStock: -quantity } },
    { new: true, ...opts }
  );
  return result;
};

/**
 * Attempt direct stock decrement (for expired-reservation race condition).
 * Returns null if insufficient stock.
 */
const decrementStock = async (productId, quantity, session = null) => {
  const opts = session ? { session } : {};
  const result = await Product.findOneAndUpdate(
    { _id: productId, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { new: true, ...opts }
  );
  return result;
};

module.exports = {
  create,
  getById,
  getByClient,
  update,
  updateImages,
  updateStock,
  updateStatus,
  deleteProduct,
  bulkCreate,
  getPublicProducts,
  reserveStock,
  releaseReservation,
  commitReservation,
  decrementStock,
};
