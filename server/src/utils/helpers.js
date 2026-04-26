const crypto = require('crypto');
const slugify = require('slugify');

/**
 * Generate a URL-safe slug from a string.
 * @param {string} text
 * @returns {string}
 */
const generateSlug = (text) =>
  slugify(text, { lower: true, strict: true, trim: true });

/**
 * Generate a unique invite code.
 * @param {number} length
 * @returns {string}
 */
const generateInviteCode = (length = 8) =>
  crypto.randomBytes(length).toString('hex').slice(0, length).toUpperCase();

/**
 * Generate a unique order number.
 * Format: VDL-YYYYMMDD-XXXXXX
 * @returns {string}
 */
const generateOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VDL-${date}-${rand}`;
};

/**
 * Generate a unique Paystack transaction reference.
 * @returns {string}
 */
const generatePaystackRef = () => {
  return `VDL_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
};

/**
 * Build MongoDB pagination options.
 * @param {object} query - Express req.query
 * @param {number} defaultLimit
 * @returns {{page: number, limit: number, skip: number, sort: object}}
 */
const paginate = (query, defaultLimit = 20) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;

  let sort = { createdAt: -1 };
  if (query.sort) {
    const direction = query.sort.startsWith('-') ? -1 : 1;
    const field = query.sort.replace(/^-/, '');
    sort = { [field]: direction };
  }

  return { page, limit, skip, sort };
};

/**
 * Build a paginated response shape.
 * @param {Array} docs
 * @param {number} total
 * @param {{page: number, limit: number}} pagination
 */
const paginatedResponse = (docs, total, { page, limit }) => ({
  items: docs,
  pagination: {
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  },
});

/**
 * Calculate three-way payment split.
 * @param {number} totalAmount - Total paid by buyer
 * @param {number} baseAmount - Sum of client base prices
 * @param {number} platformFeePercent - Platform fee as percentage (e.g. 2)
 * @returns {{platformFee: number, clientAmount: number, resellerMargin: number}}
 */
const calculatePaymentSplit = (totalAmount, baseAmount, platformFeePercent) => {
  const platformFee = Math.round((totalAmount * platformFeePercent) / 100);
  const clientAmount = baseAmount;
  const resellerMargin = totalAmount - clientAmount - platformFee;
  return { platformFee, clientAmount, resellerMargin };
};

module.exports = {
  generateSlug,
  generateInviteCode,
  generateOrderNumber,
  generatePaystackRef,
  paginate,
  paginatedResponse,
  calculatePaymentSplit,
};
