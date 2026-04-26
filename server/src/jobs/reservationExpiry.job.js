const cron = require('node-cron');
const mongoose = require('mongoose');
const CartReservation = require('../modules/payment/cartReservation.model');
const Order = require('../modules/order/order.model');
const Product = require('../modules/product/product.model');
const { RESERVATION_STATUS, ORDER_STATUS } = require('../config/constants');

/**
 * Reservation Expiry Cron Job
 *
 * Runs every minute. Finds active reservations that have exceeded
 * their 15-minute TTL, releases reserved stock, and marks orders as expired.
 *
 * All operations are performed within MongoDB sessions to ensure atomicity.
 */

let isRunning = false;

const processExpiredReservations = async () => {
  if (isRunning) return; // Prevent overlapping runs
  isRunning = true;

  try {
    const now = new Date();

    // Find all expired active reservations
    const expiredReservations = await CartReservation.find({
      status: RESERVATION_STATUS.ACTIVE,
      expiresAt: { $lte: now },
    }).limit(100); // Batch size to prevent memory pressure

    if (expiredReservations.length === 0) {
      isRunning = false;
      return;
    }

    console.log(`[Cron] Processing ${expiredReservations.length} expired reservation(s)`);

    for (const reservation of expiredReservations) {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          // Release reserved stock for each item
          for (const item of reservation.items) {
            await Product.updateOne(
              { _id: item.productId, reservedStock: { $gte: item.quantity } },
              { $inc: { reservedStock: -item.quantity } },
              { session }
            );
          }

          // Mark reservation as expired
          await CartReservation.updateOne(
            { _id: reservation._id },
            { status: RESERVATION_STATUS.EXPIRED },
            { session }
          );

          // Mark order as expired
          await Order.updateOne(
            { _id: reservation.orderId, status: ORDER_STATUS.AWAITING_PAYMENT },
            { status: ORDER_STATUS.EXPIRED },
            { session }
          );
        });

        console.log(`[Cron] Expired reservation ${reservation.paystackRef} — stock released`);
      } catch (err) {
        console.error(`[Cron] Failed to process reservation ${reservation.paystackRef}:`, err.message);
      } finally {
        await session.endSession();
      }
    }
  } catch (err) {
    console.error('[Cron] Reservation expiry job error:', err.message);
  } finally {
    isRunning = false;
  }
};

/**
 * Start the cron job — runs every minute.
 */
const startReservationExpiryJob = () => {
  const task = cron.schedule('* * * * *', processExpiredReservations, {
    scheduled: true,
    timezone: 'UTC',
  });

  console.log('[Cron] Reservation expiry job started (every 1 minute)');
  return task;
};

module.exports = { startReservationExpiryJob, processExpiredReservations };
