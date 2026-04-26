const { Router } = require('express');
const ctrl = require('./client.controller');
const validator = require('./client.validator');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

// Public route
router.get('/:slug', ctrl.getBySlug);

// Protected — client only
router.use(authenticate);
router.use(requireRole(ROLES.CLIENT));

router.post('/', validator.createProfile, ctrl.createProfile);

router.get('/me', ctrl.getProfile);
router.patch('/me', ctrl.updateProfile);
router.patch('/me/branding', ctrl.updateBranding);
router.patch('/me/storefront', ctrl.updateStorefrontSettings);
router.get('/me/resellers', ctrl.getResellers);
router.patch('/me/resellers/:id/approve', ctrl.approveReseller);
router.delete('/me/resellers/:id', ctrl.removeReseller);
router.get('/me/invite-link', ctrl.getInviteLink);
router.get('/me/metrics', ctrl.getDashboardMetrics);
router.get('/me/earnings', ctrl.getEarnings);

module.exports = router;
