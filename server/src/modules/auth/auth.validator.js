const { body } = require('express-validator');
const validate = require('../../middleware/validate.middleware');

const register = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('phone').optional().trim(),
  body('role').isIn(['client', 'reseller']).withMessage('Role must be client or reseller'),
  validate,
];

const login = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const googleAuth = [
  body('googleId').notEmpty().withMessage('Google ID required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('fullName').notEmpty().withMessage('Full name required'),
  validate,
];

const forgotPassword = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  validate,
];

const resetPassword = [
  body('token').notEmpty().withMessage('Reset token required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  validate,
];

module.exports = {
  register,
  login,
  googleAuth,
  forgotPassword,
  resetPassword,
};
