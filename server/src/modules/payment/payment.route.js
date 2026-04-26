const { Router } = require('express');
const express = require('express');
const ctrl = require('./payment.controller');
const validator = require('./payment.validator');
const verifyPaystackWebhook = require('../../middleware/paystackWebhook.middleware');

const router = Router();

// ── Payment initialization (frontend) ──────────────
router.post(
  '/initialize',
  express.json(), // Ensure JSON parsing for this route
  validator.initializePayment,
  ctrl.initializePayment
);

// ── Paystack webhooks (use raw body for signature verification) ──
// These routes receive raw body — NOT JSON parsed by express.json()
router.post(
  '/webhook/charge',
  express.raw({ type: 'application/json' }),
  verifyPaystackWebhook,
  ctrl.chargeWebhook
);

router.post(
  '/webhook/refund',
  express.raw({ type: 'application/json' }),
  verifyPaystackWebhook,
  ctrl.refundWebhook
);

// ── Payment status check ────────────────────────────
router.get('/:reference/status', ctrl.getPaymentStatus);

module.exports = router;
