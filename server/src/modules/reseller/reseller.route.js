const { Router } = require('express');
const ctrl = require('./reseller.controller');
const validator = require('./reseller.validator');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

// Public route
router.get('/store/:slug', ctrl.getStorefrontProducts);

// Protected — reseller only
router.use(authenticate);
router.use(requireRole(ROLES.RESELLER));

router.post('/join/:vendorCode', ctrl.joinClient);
router.get('/me', ctrl.getProfile);
router.patch('/me', ctrl.updateProfile);
router.get('/me/products/:clientId', ctrl.getAvailableProducts);

router.post('/me/prices', validator.setCustomPrice, ctrl.setCustomPrice);

router.get('/me/earnings', ctrl.getEarnings);
router.get('/me/metrics', ctrl.getDashboardMetrics);
router.get('/me/clients', ctrl.getClients);

module.exports = router;
