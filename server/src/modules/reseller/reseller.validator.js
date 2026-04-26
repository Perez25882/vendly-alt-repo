const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const setCustomPrice = [
  body('productId').notEmpty().withMessage('Product ID required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  validate,
];

module.exports = {
  setCustomPrice,
};
