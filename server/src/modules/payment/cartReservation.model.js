const mongoose = require('mongoose');
const { RESERVATION_STATUS } = require('../../config/constants');
const env = require('../../config/env');

const reservationItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const cartReservationSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },
    items: {
      type: [reservationItemSchema],
      required: true,
      validate: [(val) => val.length > 0, 'Reservation must have at least one item'],
    },
    resellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reseller',
      required: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(RESERVATION_STATUS),
      default: RESERVATION_STATUS.ACTIVE,
    },
    paystackRef: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + env.RESERVATION_TTL_MINUTES * 60 * 1000),
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ──────────────────────────────────────────
// paystackRef and orderId already indexed via unique:true in schema
cartReservationSchema.index({ status: 1, expiresAt: 1 }); // Cron query

module.exports = mongoose.model('CartReservation', cartReservationSchema);
