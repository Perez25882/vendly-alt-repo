const mongoose = require('mongoose');

const platformConfigSchema = new mongoose.Schema(
  {
    platformFeePercentage: {
      type: Number,
      default: 2.0, // 2% platform fee
      min: 0,
      max: 100,
    },
    minimumPayoutAmount: {
      type: Number,
      default: 50.0, // Minimum GHS 50 for payout
      min: 0,
    },
    payoutEnabled: {
      type: Boolean,
      default: true,
    },
    active: {
      type: Boolean,
      default: true,
      unique: true, // Singleton pattern, only one active config
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one active document
platformConfigSchema.index({ active: 1 }, { unique: true, partialFilterExpression: { active: true } });

module.exports = mongoose.model('PlatformConfig', platformConfigSchema);
