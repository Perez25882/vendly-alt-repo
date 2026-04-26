const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const requestPayout = [
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least 1'),
  body('method').isIn(['bank', 'mobile_money']).withMessage('Method must be bank or mobile_money'),
  body('accountDetails').isObject().withMessage('Account details required'),
  validate,
];

module.exports = {
  requestPayout,
};
