const storefrontService = require('./storefront.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const getStorefront = asyncHandler(async (req, res) => {
  const data = await storefrontService.getStorefront(req.params.slug);
  ApiResponse.ok(data).send(res);
});

const updateCustomization = asyncHandler(async (req, res) => {
  const storefront = await storefrontService.updateCustomization(req.user._id, req.body);
  ApiResponse.ok(storefront, 'Storefront updated').send(res);
});

const getCheckoutData = asyncHandler(async (req, res) => {
  const data = await storefrontService.getCheckoutData(req.params.slug, req.params.productId);
  ApiResponse.ok(data).send(res);
});

module.exports = { getStorefront, updateCustomization, getCheckoutData };
