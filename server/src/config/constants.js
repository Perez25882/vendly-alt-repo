/**
 * Application-wide constants and enums.
 * Single source of truth — no magic strings elsewhere.
 */

const ROLES = Object.freeze({
  OWNER: 'owner',
  CLIENT: 'client',
  RESELLER: 'reseller',
});

const ORDER_STATUS = Object.freeze({
  PENDING: 'pending',
  AWAITING_PAYMENT: 'awaiting_payment',
  SUCCESS: 'success',
  FAILED: 'failed',
  EXPIRED: 'expired',
  REFUND_PENDING: 'refund_pending',
  REFUND_COMPLETED: 'refund_completed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

const FULFILMENT_STATUS = Object.freeze({
  UNFULFILLED: 'unfulfilled',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
});

const PAYOUT_STATUS = Object.freeze({
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
});

const PAYOUT_METHOD = Object.freeze({
  BANK: 'bank',
  MOBILE_MONEY: 'mobile_money',
});

const PRODUCT_STATUS = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  DRAFT: 'draft',
});

const CLIENT_STATUS = Object.freeze({
  ACTIVE: 'active',
  PENDING: 'pending',
  SUSPENDED: 'suspended',
});

const RESELLER_STATUS = Object.freeze({
  ACTIVE: 'active',
  PENDING: 'pending',
  SUSPENDED: 'suspended',
});

const SUBSCRIPTION_TIER = Object.freeze({
  EARLY_ONBOARDER: 'early_onboarder',
  STANDARD: 'standard',
});

const RESERVATION_STATUS = Object.freeze({
  ACTIVE: 'active',
  COMMITTED: 'committed',
  EXPIRED: 'expired',
  RELEASED: 'released',
});

const DISPUTE_STATUS = Object.freeze({
  OPEN: 'open',
  INVESTIGATING: 'investigating',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
});

const DISPUTE_TYPE = Object.freeze({
  PRODUCT_ISSUE: 'product_issue',
  PAYMENT: 'payment',
  DELIVERY: 'delivery',
  OTHER: 'other',
});

module.exports = {
  ROLES,
  ORDER_STATUS,
  FULFILMENT_STATUS,
  PAYOUT_STATUS,
  PAYOUT_METHOD,
  PRODUCT_STATUS,
  CLIENT_STATUS,
  RESELLER_STATUS,
  SUBSCRIPTION_TIER,
  RESERVATION_STATUS,
  DISPUTE_STATUS,
  DISPUTE_TYPE,
};
