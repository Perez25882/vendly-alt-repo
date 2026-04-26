const paymentService = require('./payment.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

/**
 * Initialize a payment — called by the frontend at checkout.
 */
const initializePayment = asyncHandler(async (req, res) => {
  const result = await paymentService.initializePayment(req.body);
  ApiResponse.created(result, 'Payment initialized').send(res);
});

/**
 * Paystack charge webhook handler (charge.success / charge.failed).
 * Must always return 200 to Paystack regardless of processing outcome.
 */
const chargeWebhook = asyncHandler(async (req, res) => {
  const event = req.body;

  if (event.event === 'charge.success' || event.event === 'charge.failed') {
    const result = await paymentService.processChargeWebhook(event);
    console.log(`[Webhook] Charge event processed:`, result);
  }

  // Always return 200 to Paystack
  res.sendStatus(200);
});

/**
 * Paystack refund webhook handler (refund.processed / refund.failed).
 */
const refundWebhook = asyncHandler(async (req, res) => {
  const event = req.body;

  if (event.event === 'refund.processed' || event.event === 'refund.failed') {
    const result = await paymentService.processRefundWebhook(event);
    console.log(`[Webhook] Refund event processed:`, result);
  }

  res.sendStatus(200);
});

/**
 * Get payment status by reference.
 */
const getPaymentStatus = asyncHandler(async (req, res) => {
  const status = await paymentService.getPaymentStatus(req.params.reference);
  ApiResponse.ok(status).send(res);
});

module.exports = { initializePayment, chargeWebhook, refundWebhook, getPaymentStatus };
