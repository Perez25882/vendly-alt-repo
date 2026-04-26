const mongoose = require('mongoose');
const crypto = require('crypto');
const { CLIENT_STATUS, SUBSCRIPTION_TIER } = require('../../config/constants');
const env = require('../../config/env');

const clientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [150, 'Business name cannot exceed 150 characters'],
    },
    category: {
      type: String,
      required: [true, 'Business category is required'],
      trim: true,
    },
    logo: {
      type: String,
      default: '',
    },
    storefront: {
      brandColors: {
        primary: { type: String, default: '#476456' },
        accent: { type: String, default: '#5f7d6e' },
        background: { type: String, default: '#ffffff' },
        text: { type: String, default: '#1a1c1a' },
      },
      typography: {
        headingFont: { type: String, default: 'Inter' },
        bodyFont: { type: String, default: 'Inter' },
      },
      heroSection: {
        title: { type: String, default: 'Premium Products, Delivered.' },
        subtitle: { type: String, default: 'Established Excellence' },
        imageUrl: { type: String, default: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=2000' },
      },
      theme: {
        type: String,
        default: 'minimal',
      },
      bannerImage: {
        type: String,
        default: '',
      },
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    platformUrl: {
      type: String,
      default: '',
    },
    subscriptionTier: {
      type: String,
      enum: Object.values(SUBSCRIPTION_TIER),
      default: SUBSCRIPTION_TIER.EARLY_ONBOARDER,
    },
    subscriptionExpiry: {
      type: Date,
      default: null,
    },
    requiresResellerApproval: {
      type: Boolean,
      default: false,
    },
    vendorCode: {
      type: String,
      required: true,
      unique: true,
    },
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(CLIENT_STATUS),
      default: CLIENT_STATUS.ACTIVE,
    },
    paymentSettings: {
      provider: { type: String, default: 'paystack' },
      secretKey: { type: String, default: '', select: false },
      publicKey: { type: String, default: '' },
      integrationStatus: { type: String, enum: ['unconfigured', 'connected', 'error'], default: 'unconfigured' },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────
// userId, slug, vendorCode already indexed via unique:true in schema
clientSchema.index({ status: 1 });
clientSchema.index({ isDeleted: 1 });

// ── Middleware: Encrypt Secret Key ───────────────────
// A basic symmetric encryption for API keys before saving
clientSchema.pre('save', function (next) {
  const client = this;
  if (!client.isModified('paymentSettings.secretKey') || !client.paymentSettings.secretKey) {
    return next();
  }

  try {
    const algorithm = 'aes-256-cbc';
    // Using JWT_SECRET as a fallback encryption key if a dedicated ENCRYPTION_KEY is not available
    const key = crypto.scryptSync(env.JWT_SECRET || 'vendly-secure-key', 'salt', 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    let encrypted = cipher.update(client.paymentSettings.secretKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    client.paymentSettings.secretKey = `${iv.toString('hex')}:${encrypted}`;
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('Client', clientSchema);
