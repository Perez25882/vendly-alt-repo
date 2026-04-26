const mongoose = require('mongoose');
const { RESELLER_STATUS } = require('../../config/constants');

const resellerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    clientIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
      },
    ],
    // Keeping for record. Reseller currently uses storefrontSlug which serves this exact purpose.
    storefrontSlug: {
      type: String,
      unique: true,
      lowercase: true,
      sparse: true,
    },
    storefrontUrl: {
      type: String,
      default: '',
    },
    photo: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(RESELLER_STATUS),
      default: RESELLER_STATUS.PENDING,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────
// userId and storefrontSlug already indexed via unique:true in schema
resellerSchema.index({ clientIds: 1 });
resellerSchema.index({ status: 1 });

module.exports = mongoose.model('Reseller', resellerSchema);
