const mongoose = require('mongoose');
const { PAYOUT_STATUS, PAYOUT_METHOD } = require('../../config/constants');

const payoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userType: {
      type: String,
      enum: ['client', 'reseller'],
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Payout amount is required'],
      min: [1, 'Payout amount must be at least 1'],
    },
    method: {
      type: String,
      enum: Object.values(PAYOUT_METHOD),
      required: [true, 'Payout method is required'],
    },
    accountDetails: {
      bankName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      accountName: { type: String, default: '' },
      bankCode: { type: String, default: '' },
      mobileNumber: { type: String, default: '' },
      provider: { type: String, default: '' }, // e.g. 'MTN', 'Vodafone'
    },
    status: {
      type: String,
      enum: Object.values(PAYOUT_STATUS),
      default: PAYOUT_STATUS.PENDING,
    },
    reference: {
      type: String,
      unique: true,
      sparse: true,
    },
    paystackRecipientCode: {
      type: String,
      default: '',
    },
    processedAt: {
      type: Date,
      default: null,
    },
    failureReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ──────────────────────────────────────────
// reference already indexed via unique:true in schema
payoutSchema.index({ userId: 1, createdAt: -1 });
payoutSchema.index({ status: 1 });

module.exports = mongoose.model('Payout', payoutSchema);
