const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const createProfile = [
  body('businessName').trim().notEmpty().withMessage('Business name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('description').optional().trim(),
  validate,
];

module.exports = {
  createProfile,
};
