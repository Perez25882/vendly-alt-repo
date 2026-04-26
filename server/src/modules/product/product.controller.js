const productService = require('./product.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const create = asyncHandler(async (req, res) => {
  const product = await productService.create(req.user._id, req.body, req.files || []);
  ApiResponse.created(product, 'Product created').send(res);
});

const getAll = asyncHandler(async (req, res) => {
  const result = await productService.getByClient(req.user._id, req.query);
  ApiResponse.ok(result).send(res);
});

const getById = asyncHandler(async (req, res) => {
  const product = await productService.getById(req.params.id);
  ApiResponse.ok(product).send(res);
});

const update = asyncHandler(async (req, res) => {
  const product = await productService.update(req.params.id, req.user._id, req.body);
  ApiResponse.ok(product, 'Product updated').send(res);
});

const updateImages = asyncHandler(async (req, res) => {
  const product = await productService.updateImages(req.params.id, req.user._id, req.files || []);
  ApiResponse.ok(product, 'Images updated').send(res);
});

const updateStock = asyncHandler(async (req, res) => {
  const product = await productService.updateStock(req.params.id, req.user._id, req.body.stock);
  ApiResponse.ok(product, 'Stock updated').send(res);
});

const updateStatus = asyncHandler(async (req, res) => {
  const product = await productService.updateStatus(req.params.id, req.user._id, req.body.status);
  ApiResponse.ok(product, 'Status updated').send(res);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.params.id, req.user._id);
  ApiResponse.ok(result).send(res);
});

const bulkCreate = asyncHandler(async (req, res) => {
  const result = await productService.bulkCreate(req.user._id, req.body.products);
  ApiResponse.created(result, 'Bulk upload complete').send(res);
});

const getPublicProducts = asyncHandler(async (req, res) => {
  const result = await productService.getPublicProducts(req.params.clientId, req.query);
  ApiResponse.ok(result).send(res);
});

module.exports = {
  create, getAll, getById, update, updateImages, updateStock,
  updateStatus, deleteProduct, bulkCreate, getPublicProducts,
};
