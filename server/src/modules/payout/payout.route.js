const { Router } = require('express');
const ctrl = require('./payout.controller');
const validator = require('./payout.validator');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRole(ROLES.CLIENT, ROLES.RESELLER),
  validator.requestPayout,
  ctrl.requestPayout
);

router.get('/me', ctrl.getMyPayouts);

// Admin only
router.get('/pending', requireRole(ROLES.OWNER), ctrl.getPendingPayouts);
router.patch('/:id/process', requireRole(ROLES.OWNER), ctrl.processPayout);
router.get('/stats', requireRole(ROLES.OWNER), ctrl.getPayoutStats);

module.exports = router;
