const { Router } = require('express');
const ctrl = require('./analytics.controller');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

router.use(authenticate);

// User-level
router.get('/sales', ctrl.getSalesData);

// Admin only
router.get('/overview', requireRole(ROLES.OWNER), ctrl.getPlatformOverview);
router.get('/growth', requireRole(ROLES.OWNER), ctrl.getGrowthData);
router.get('/top-clients', requireRole(ROLES.OWNER), ctrl.getTopClients);
router.get('/top-resellers', requireRole(ROLES.OWNER), ctrl.getTopResellers);
router.get('/audit-logs', requireRole(ROLES.OWNER), ctrl.getAuditLogs);
router.get('/revenue', requireRole(ROLES.OWNER), ctrl.getRevenueBreakdown);

module.exports = router;
