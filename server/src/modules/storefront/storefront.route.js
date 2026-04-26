const { Router } = require('express');
const ctrl = require('./storefront.controller');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

// Public routes
router.get('/:slug', ctrl.getStorefront);
router.get('/:slug/checkout/:productId', ctrl.getCheckoutData);

// Protected — reseller only
router.patch('/me', authenticate, requireRole(ROLES.RESELLER), ctrl.updateCustomization);

module.exports = router;
