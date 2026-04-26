const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const initializePayment = [
  body('items').isArray({ min: 1 }).withMessage('At least one item required'),
  body('items.*.productId').notEmpty().withMessage('Product ID required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('items.*.unitPrice').isFloat({ min: 0 }).withMessage('Unit price required'),
  body('buyer.name').trim().notEmpty().withMessage('Buyer name required'),
  body('buyer.phone').trim().notEmpty().withMessage('Buyer phone required'),
  body('buyer.email').isEmail().normalizeEmail().withMessage('Valid buyer email required'),
  body('resellerSlug').trim().notEmpty().withMessage('Reseller slug required'),
  validate,
];

module.exports = {
  initializePayment,
};
