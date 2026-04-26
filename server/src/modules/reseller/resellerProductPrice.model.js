const mongoose = require('mongoose');

const resellerProductPriceSchema = new mongoose.Schema(
  {
    resellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reseller',
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    customPrice: {
      type: Number,
      required: [true, 'Custom price is required'],
      min: [0, 'Price cannot be negative'],
    },
    isListed: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Compound unique index — one price per reseller-product pair ───
resellerProductPriceSchema.index({ resellerId: 1, productId: 1 }, { unique: true });
resellerProductPriceSchema.index({ resellerId: 1, isListed: 1 });
resellerProductPriceSchema.index({ productId: 1 });

module.exports = mongoose.model('ResellerProductPrice', resellerProductPriceSchema);
