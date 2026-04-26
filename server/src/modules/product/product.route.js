const { Router } = require('express');
const ctrl = require('./product.controller');
const validator = require('./product.validator');
const { authenticate, requireRole } = require('../../middleware/auth.middleware');
const { uploadMultiple } = require('../../middleware/upload.middleware');
const { ROLES } = require('../../config/constants');

const router = Router();

// Public route
router.get('/public/:clientId', ctrl.getPublicProducts);

// Protected — client only
router.use(authenticate);
router.use(requireRole(ROLES.CLIENT));

router.post('/', uploadMultiple('images', 10), validator.create, ctrl.create);

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);

router.patch('/:id', validator.update, ctrl.update);
router.patch('/:id/images', uploadMultiple('images', 10), ctrl.updateImages);
router.patch('/:id/stock', validator.updateStock, ctrl.updateStock);
router.patch('/:id/status', validator.updateStatus, ctrl.updateStatus);
router.delete('/:id', ctrl.deleteProduct);

router.post('/bulk', validator.bulkCreate, ctrl.bulkCreate);

module.exports = router;
