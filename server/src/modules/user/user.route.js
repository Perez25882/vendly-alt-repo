const { Router } = require('express');
const ctrl = require('./user.controller');
const validator = require('./user.validator');
const { authenticate } = require('../../middleware/auth.middleware');

const router = Router();

router.use(authenticate);

router.get('/me', ctrl.getProfile);
router.patch('/me', validator.updateProfile, ctrl.updateProfile);
router.patch('/me/password', validator.changePassword, ctrl.changePassword);

module.exports = router;
