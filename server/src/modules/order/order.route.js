const { Router } = require('express');
const ctrl = require('./order.controller');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

// Public — buyer order lookup
router.get('/lookup/:email', ctrl.getBuyerOrders);

// Protected
router.use(authenticate);

router.get('/client', requireRole(ROLES.CLIENT), ctrl.getClientOrders);
router.get('/reseller', requireRole(ROLES.RESELLER), ctrl.getResellerOrders);

router.get('/:id', ctrl.getById);
router.get('/:id/split', ctrl.getOrderSplit);
router.patch('/:id/status', requireRole(ROLES.OWNER), ctrl.updateStatus);
router.patch('/:id/fulfil', requireRole(ROLES.CLIENT), ctrl.confirmFulfilment);

module.exports = router;
