const { Router } = require('express');
const ctrl = require('./auth.controller');
const validator = require('./auth.validator');
const { authenticate } = require('../../middleware/auth.middleware');
const { authLimiter } = require('../../middleware/rateLimiter.middleware');

const router = Router();

router.post('/register', authLimiter, validator.register, ctrl.register);
router.post('/login', authLimiter, validator.login, ctrl.login);
router.post('/refresh', ctrl.refresh);
router.post('/google', authLimiter, validator.googleAuth, ctrl.googleAuth);
router.post('/logout', authenticate, ctrl.logout);
router.post('/forgot-password', authLimiter, validator.forgotPassword, ctrl.forgotPassword);
router.post('/reset-password', authLimiter, validator.resetPassword, ctrl.resetPassword);
router.get('/me', authenticate, ctrl.getMe);

module.exports = router;
