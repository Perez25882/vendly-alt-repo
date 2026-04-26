const mongoose = require('mongoose');
const { DISPUTE_STATUS, DISPUTE_TYPE } = require('../../config/constants');

const disputeSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(DISPUTE_TYPE),
      required: [true, 'Dispute type is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    evidence: {
      type: [String], // Array of image URLs
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(DISPUTE_STATUS),
      default: DISPUTE_STATUS.OPEN,
    },
    resolution: {
      type: String,
      default: '',
      maxlength: [2000, 'Resolution cannot exceed 2000 characters'],
    },
    adminNotes: {
      type: String,
      default: '',
      maxlength: [2000, 'Admin notes cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ──────────────────────────────────────────
disputeSchema.index({ orderId: 1 });
disputeSchema.index({ raisedBy: 1 });
disputeSchema.index({ status: 1 });
disputeSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Dispute', disputeSchema);
