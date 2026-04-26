const { Router } = require('express');
const ctrl = require('./dispute.controller');
const validator = require('./dispute.validator');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { uploadMultiple } = require('../../middleware/upload.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

router.use(authenticate);

router.post('/', validator.create, ctrl.create);

router.get('/me', ctrl.getMyDisputes);

// Admin routes
router.get('/', requireRole(ROLES.OWNER), ctrl.getAll);
router.get('/:id', ctrl.getById);

router.patch(
  '/:id',
  requireRole(ROLES.OWNER),
  validator.updateStatus,
  ctrl.updateStatus
);

router.post('/:id/evidence', uploadMultiple('evidence', 5), ctrl.addEvidence);

module.exports = router;
