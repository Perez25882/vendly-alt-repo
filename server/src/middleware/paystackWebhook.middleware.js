const crypto = require('crypto');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

/**
 * Paystack webhook signature verification middleware.
 *
 * IMPORTANT: This middleware must receive the RAW request body (Buffer).
 * Webhook routes must use express.raw() instead of express.json().
 *
 * Paystack signs webhooks with HMAC SHA-512 using the secret key.
 * The signature is sent in the 'x-paystack-signature' header.
 */
const verifyPaystackWebhook = (req, _res, next) => {
  try {
    const signature = req.headers['x-paystack-signature'];
    if (!signature) {
      throw ApiError.unauthorized('Missing Paystack webhook signature');
    }

    const hash = crypto
      .createHmac('sha512', env.PAYSTACK_SECRET_KEY)
      .update(req.body) // req.body is a Buffer when using express.raw()
      .digest('hex');

    if (hash !== signature) {
      throw ApiError.unauthorized('Invalid Paystack webhook signature');
    }

    // Parse the raw body into JSON and attach to req
    req.body = JSON.parse(req.body.toString('utf8'));
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    next(ApiError.badRequest('Invalid webhook payload'));
  }
};

module.exports = verifyPaystackWebhook;
