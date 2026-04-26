const mongoose = require('mongoose');
const CartReservation = require('./cartReservation.model');
const Order = require('../order/order.model');
const ResellerProduct = require('../reseller/resellerProductPrice.model');
const Reseller = require('../reseller/reseller.model');
const Client = require('../client/client.model');
const Product = require('../product/product.model');
const productService = require('../product/product.service');
const ApiError = require('../../utils/ApiError');
const env = require('../../config/env');
const paystack = require('../../config/paystack');
const { generateOrderNumber, generatePaystackRef, calculatePaymentSplit } = require('../../utils/helpers');
const { ORDER_STATUS, RESERVATION_STATUS } = require('../../config/constants');

/**
 * Payment Service — payment initialization, charge webhooks, refund webhooks.
 * Handles atomic stock reservation, price validation, and race conditions.
 */

/**
 * Initialize payment — validate prices, reserve stock, create order, call Paystack.
 */
const initializePayment = async ({ items, buyer, resellerSlug, callback_url }) => {
  // 1. Resolve reseller
  const reseller = await Reseller.findOne({ storefrontSlug: resellerSlug });
  if (!reseller) throw ApiError.notFound('Reseller storefront not found');

  // 2. Validate each item against ResellerProduct prices
  const validatedItems = [];
  let totalAmount = 0;
  let baseAmount = 0;
  let clientId = null;

  for (const item of items) {
    const rp = await ResellerProduct.findOne({
      resellerId: reseller._id,
      productId: item.productId,
      isListed: true,
    }).populate('productId');

    if (!rp || !rp.productId) {
      throw ApiError.badRequest(`Product ${item.productId} is not available on this storefront`);
    }

    // Price integrity check — the price the frontend sends must match the reseller's set price
    if (Math.abs(item.unitPrice - rp.customPrice) > 0.01) {
      throw ApiError.badRequest(
        `Price mismatch for "${rp.productId.name}". Expected ${rp.customPrice}, got ${item.unitPrice}`
      );
    }

    // Stock availability check (preliminary — atomic reservation comes next)
    const available = rp.productId.stock - rp.productId.reservedStock;
    if (available < item.quantity) {
      throw ApiError.badRequest(
        `Insufficient stock for "${rp.productId.name}". Available: ${available}, Requested: ${item.quantity}`
      );
    }

    if (!clientId) clientId = rp.clientId;

    validatedItems.push({
      productId: rp.productId._id,
      quantity: item.quantity,
      unitPrice: rp.customPrice,
      basePrice: rp.productId.basePrice,
    });

    totalAmount += rp.customPrice * item.quantity;
    baseAmount += rp.productId.basePrice * item.quantity;
  }

  // 3. Calculate three-way split
  const client = await Client.findById(clientId);
  const feePercent = client?.subscriptionTier === 'early_onboarder' ? 0 : env.PLATFORM_FEE_PERCENT;
  const { platformFee, clientAmount, resellerMargin } = calculatePaymentSplit(totalAmount, baseAmount, feePercent);

  // 4. Atomic stock reservation within a MongoDB session
  const session = await mongoose.startSession();
  let order;
  let reservation;
  const paystackRef = generatePaystackRef();

  try {
    await session.withTransaction(async () => {
      // Reserve stock for each item atomically
      for (const item of validatedItems) {
        await productService.reserveStock(item.productId, item.quantity, session);
      }

      // Create order
      const orderData = {
        orderNumber: generateOrderNumber(),
        resellerId: reseller._id,
        clientId,
        items: validatedItems,
        buyer: {
          name: buyer.name,
          phone: buyer.phone,
          email: buyer.email.toLowerCase(),
          address: buyer.address || '',
        },
        totalAmount,
        baseAmount,
        resellerMargin,
        platformFee,
        status: ORDER_STATUS.AWAITING_PAYMENT,
        paystackRef,
      };

      [order] = await Order.create([orderData], { session });

      // Create cart reservation
      [reservation] = await CartReservation.create(
        [
          {
            orderId: order._id,
            items: validatedItems,
            resellerId: reseller._id,
            clientId,
            totalAmount,
            status: RESERVATION_STATUS.ACTIVE,
            paystackRef,
            expiresAt: new Date(Date.now() + env.RESERVATION_TTL_MINUTES * 60 * 1000),
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  // 5. Initialize Paystack transaction
  const paystackData = await paystack.initializeTransaction({
    email: buyer.email,
    amount: Math.round(totalAmount * 100), // Convert to pesewas
    reference: paystackRef,
    callback_url,
    metadata: {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      resellerSlug,
      custom_fields: [
        { display_name: 'Order Number', variable_name: 'order_number', value: order.orderNumber },
      ],
    },
  });

  return {
    authorizationUrl: paystackData.authorization_url,
    accessCode: paystackData.access_code,
    reference: paystackRef,
    orderNumber: order.orderNumber,
    orderId: order._id,
  };
};

/**
 * Process charge webhook — handles charge.success and charge.failed events.
 */
const processChargeWebhook = async (event) => {
  const { reference } = event.data;
  const eventType = event.event; // 'charge.success' or 'charge.failed'

  const reservation = await CartReservation.findOne({ paystackRef: reference });
  if (!reservation) {
    console.warn(`[Payment] No reservation found for reference: ${reference}`);
    return { handled: false, reason: 'no_reservation' };
  }

  // ── IDEMPOTENCY GUARD ────────────────────────────────
  if (reservation.status === RESERVATION_STATUS.COMMITTED) {
    return { handled: true, reason: 'already_committed' };
  }

  // ── CHARGE.FAILED ────────────────────────────────────
  if (eventType === 'charge.failed') {
    return await _handleChargeFailed(reservation);
  }

  // ── CHARGE.SUCCESS ───────────────────────────────────
  if (eventType === 'charge.success') {
    if (reservation.status === RESERVATION_STATUS.ACTIVE) {
      return await _handleChargeSuccessNormal(reservation);
    }

    if (reservation.status === RESERVATION_STATUS.EXPIRED) {
      return await _handleChargeSuccessExpired(reservation, event.data);
    }

    if (reservation.status === RESERVATION_STATUS.RELEASED) {
      // Already cleaned up by a failed webhook — refund
      return await _triggerRefund(reservation, 'Reservation already released');
    }
  }

  return { handled: false, reason: 'unhandled_event' };
};

/**
 * Handle charge.failed — release reserved stock.
 */
const _handleChargeFailed = async (reservation) => {
  if (reservation.status !== RESERVATION_STATUS.ACTIVE) {
    return { handled: true, reason: 'already_processed' };
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const item of reservation.items) {
        await productService.releaseReservation(item.productId, item.quantity, session);
      }

      reservation.status = RESERVATION_STATUS.RELEASED;
      await reservation.save({ session });

      await Order.updateOne(
        { _id: reservation.orderId },
        { status: ORDER_STATUS.FAILED },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  console.log(`[Payment] Charge failed, stock released for ref: ${reservation.paystackRef}`);
  return { handled: true, reason: 'charge_failed_stock_released' };
};

/**
 * Happy path — reservation is active, payment succeeded.
 * Commit reservation: decrement stock & reservedStock atomically.
 */
const _handleChargeSuccessNormal = async (reservation) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const item of reservation.items) {
        const result = await productService.commitReservation(item.productId, item.quantity, session);
        if (!result) {
          throw new Error(`Stock commit failed for product ${item.productId}`);
        }
      }

      reservation.status = RESERVATION_STATUS.COMMITTED;
      await reservation.save({ session });

      await Order.updateOne(
        { _id: reservation.orderId },
        { status: ORDER_STATUS.SUCCESS },
        { session }
      );

      // Update client and reseller earnings
      const order = await Order.findById(reservation.orderId).session(session);
      if (order) {
        await Client.updateOne(
          { _id: order.clientId },
          { $inc: { totalEarnings: order.baseAmount } },
          { session }
        );
        await Reseller.updateOne(
          { _id: order.resellerId },
          { $inc: { totalEarnings: order.resellerMargin } },
          { session }
        );
      }
    });
  } finally {
    await session.endSession();
  }

  console.log(`[Payment] Payment successful, stock committed for ref: ${reservation.paystackRef}`);
  return { handled: true, reason: 'payment_success' };
};

/**
 * Race condition path — cron already expired the reservation.
 * reservedStock was already released. Must attempt DIRECT stock decrement.
 * If stock insufficient for ANY item → refund the entire transaction.
 */
const _handleChargeSuccessExpired = async (reservation, paystackData) => {
  const session = await mongoose.startSession();
  let allStockAvailable = true;
  const decrementedProducts = [];

  try {
    await session.withTransaction(async () => {
      // Attempt atomic stock decrement for each item
      for (const item of reservation.items) {
        const result = await productService.decrementStock(item.productId, item.quantity, session);
        if (!result) {
          allStockAvailable = false;
          break;
        }
        decrementedProducts.push({ productId: item.productId, quantity: item.quantity });
      }

      if (allStockAvailable) {
        // All items had stock — process the order
        reservation.status = RESERVATION_STATUS.COMMITTED;
        await reservation.save({ session });

        await Order.updateOne(
          { _id: reservation.orderId },
          { status: ORDER_STATUS.SUCCESS },
          { session }
        );

        const order = await Order.findById(reservation.orderId).session(session);
        if (order) {
          await Client.updateOne(
            { _id: order.clientId },
            { $inc: { totalEarnings: order.baseAmount } },
            { session }
          );
          await Reseller.updateOne(
            { _id: order.resellerId },
            { $inc: { totalEarnings: order.resellerMargin } },
            { session }
          );
        }
      } else {
        // Rollback any decrements already made in this transaction
        // (The transaction abort handles this automatically via session)
        throw new Error('INSUFFICIENT_STOCK_REFUND_REQUIRED');
      }
    });
  } catch (err) {
    if (err.message === 'INSUFFICIENT_STOCK_REFUND_REQUIRED') {
      console.log(`[Payment] Expired reservation, stock unavailable — triggering refund for ref: ${reservation.paystackRef}`);
      return await _triggerRefund(reservation, 'Stock unavailable after reservation expiry');
    }
    throw err;
  } finally {
    await session.endSession();
  }

  console.log(`[Payment] Late payment processed (expired reservation), stock available for ref: ${reservation.paystackRef}`);
  return { handled: true, reason: 'expired_but_stock_available' };
};

/**
 * Trigger Paystack refund and update order status.
 */
const _triggerRefund = async (reservation, reason) => {
  try {
    await paystack.createRefund({
      transaction: reservation.paystackRef,
      merchant_note: reason,
    });

    await Order.updateOne(
      { _id: reservation.orderId },
      { status: ORDER_STATUS.REFUND_PENDING }
    );

    reservation.status = RESERVATION_STATUS.RELEASED;
    await reservation.save();

    console.log(`[Payment] Refund initiated for ref: ${reservation.paystackRef}`);
    return { handled: true, reason: 'refund_initiated' };
  } catch (err) {
    console.error(`[Payment] Refund API call failed for ref: ${reservation.paystackRef}`, err.message);
    // Still mark as refund_pending — ops team will handle manually
    await Order.updateOne(
      { _id: reservation.orderId },
      { status: ORDER_STATUS.REFUND_PENDING }
    );
    return { handled: true, reason: 'refund_api_failed_marked_pending' };
  }
};

/**
 * Process refund webhook — handles refund.processed and refund.failed events.
 */
const processRefundWebhook = async (event) => {
  const refundData = event.data;
  const transactionRef = refundData.transaction?.reference || refundData.transaction_reference;

  if (!transactionRef) {
    console.warn('[Payment] Refund webhook missing transaction reference');
    return { handled: false, reason: 'missing_reference' };
  }

  const order = await Order.findOne({ paystackRef: transactionRef });
  if (!order) {
    console.warn(`[Payment] No order found for refund reference: ${transactionRef}`);
    return { handled: false, reason: 'no_order' };
  }

  if (event.event === 'refund.processed') {
    order.status = ORDER_STATUS.REFUND_COMPLETED;
    await order.save();
    console.log(`[Payment] Refund completed for order: ${order.orderNumber}`);
    return { handled: true, reason: 'refund_completed' };
  }

  if (event.event === 'refund.failed') {
    // Keep as refund_pending — needs manual intervention
    console.error(`[Payment] Refund failed for order: ${order.orderNumber}. Manual intervention required.`);
    return { handled: true, reason: 'refund_failed_manual_needed' };
  }

  return { handled: false, reason: 'unhandled_refund_event' };
};

/**
 * Get payment status by reference.
 */
const getPaymentStatus = async (reference) => {
  const order = await Order.findOne({ paystackRef: reference })
    .select('orderNumber status totalAmount createdAt');
  if (!order) throw ApiError.notFound('Payment not found');

  const reservation = await CartReservation.findOne({ paystackRef: reference })
    .select('status expiresAt');

  return {
    orderNumber: order.orderNumber,
    orderStatus: order.status,
    totalAmount: order.totalAmount,
    reservationStatus: reservation?.status || 'unknown',
    reservationExpiry: reservation?.expiresAt || null,
    createdAt: order.createdAt,
  };
};

module.exports = {
  initializePayment,
  processChargeWebhook,
  processRefundWebhook,
  getPaymentStatus,
};
