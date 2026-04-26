const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const create = [
  body('name').trim().notEmpty().withMessage('Product name required'),
  body('basePrice').isFloat({ min: 0 }).withMessage('Valid base price required'),
  body('category').trim().notEmpty().withMessage('Category required'),
  body('stock').optional().isInt({ min: 0 }),
  validate,
];

const update = [
  body('name').optional().trim().notEmpty(),
  body('basePrice').optional().isFloat({ min: 0 }),
  body('category').optional().trim().notEmpty(),
  validate,
];

const updateStock = [
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  validate,
];

const updateStatus = [
  body('status').isIn(['active', 'inactive', 'draft']).withMessage('Invalid status'),
  validate,
];

const bulkCreate = [
  body('products').isArray({ min: 1 }).withMessage('Products array required'),
  validate,
];

module.exports = {
  create,
  update,
  updateStock,
  updateStatus,
  bulkCreate,
};
