const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const updateProfile = [
  body('fullName').optional().trim().isLength({ min: 2 }),
  body('phone').optional().trim(),
  body('avatar').optional().trim().isURL(),
  validate,
];

const changePassword = [
  body('oldPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  validate,
];

module.exports = {
  updateProfile,
  changePassword,
};
