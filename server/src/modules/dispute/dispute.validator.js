const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const create = [
  body('orderId').notEmpty().withMessage('Order ID required'),
  body('type').isIn(['product_issue', 'payment', 'delivery', 'other']).withMessage('Invalid dispute type'),
  body('description').trim().notEmpty().withMessage('Description required'),
  validate,
];

const updateStatus = [
  body('status').optional().isIn(['open', 'investigating', 'resolved', 'closed']),
  body('resolution').optional().trim(),
  body('adminNotes').optional().trim(),
  validate,
];

module.exports = {
  create,
  updateStatus,
};
