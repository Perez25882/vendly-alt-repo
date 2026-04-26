const mongoose = require('mongoose');
const { PRODUCT_STATUS } = require('../../config/constants');

const variantSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true },  // e.g. 'size', 'colour'
    value: { type: String, required: true, trim: true },  // e.g. 'XL', 'Red'
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    images: {
      type: [String],
      validate: [
        (val) => val.length <= 10,
        'Cannot have more than 10 images',
      ],
      default: [],
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Price cannot be negative'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    reservedStock: {
      type: Number,
      default: 0,
      min: 0,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(PRODUCT_STATUS),
      default: PRODUCT_STATUS.DRAFT,
    },
    isNewArrival: {
      type: Boolean,
      default: true,
    },
    slug: {
      type: String,
      lowercase: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    reviewMetrics: {
      averageRating: { type: Number, default: 0, min: 0, max: 5 },
      totalReviews: { type: Number, default: 0, min: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Virtual: available stock ─────────────────────────
productSchema.virtual('availableStock').get(function () {
  return this.stock - this.reservedStock;
});

// ── Indexes ──────────────────────────────────────────
productSchema.index({ clientId: 1, status: 1 });
productSchema.index({ clientId: 1, isDeleted: 1 });
productSchema.index({ category: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ isDeleted: 1 });
productSchema.index({ name: 'text', description: 'text' }); // Text search

module.exports = mongoose.model('Product', productSchema);
