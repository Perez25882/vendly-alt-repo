const mongoose = require('mongoose');

const storefrontSchema = new mongoose.Schema(
  {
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
    customSettings: {
      primaryColor: { type: String, default: '#476456' },
      accentColor: { type: String, default: '#5f7d6e' },
      backgroundColor: { type: String, default: '#ffffff' },
      textColor: { type: String, default: '#1a1c1a' },
      headingFont: { type: String, default: 'Inter' },
      bodyFont: { type: String, default: 'Inter' },
      heroTitle: { type: String, default: 'Premium Products, Delivered.' },
      heroSubtitle: { type: String, default: 'Established Excellence' },
      heroImage: { type: String, default: '' },
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────
storefrontSchema.index({ resellerId: 1, clientId: 1 }, { unique: true });

module.exports = mongoose.model('Storefront', storefrontSchema);
