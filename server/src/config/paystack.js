const axios = require('axios');
const env = require('./env');

const paystackClient = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: {
    Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

/**
 * Initialize a Paystack transaction.
 * @param {{email: string, amount: number, reference: string, callback_url?: string, metadata?: object}} params
 * @returns {Promise<{authorization_url: string, access_code: string, reference: string}>}
 */
const initializeTransaction = async ({ email, amount, reference, callback_url, metadata }) => {
  const { data } = await paystackClient.post('/transaction/initialize', {
    email,
    amount, // Amount in pesewas (kobo) — smallest currency unit
    reference,
    callback_url,
    metadata,
  });
  return data.data;
};

/**
 * Verify a Paystack transaction by reference.
 * @param {string} reference
 */
const verifyTransaction = async (reference) => {
  const { data } = await paystackClient.get(`/transaction/verify/${reference}`);
  return data.data;
};

/**
 * Create a refund for a Paystack transaction.
 * @param {{transaction: string, amount?: number, merchant_note?: string}} params
 * @returns {Promise<object>}
 */
const createRefund = async ({ transaction, amount, merchant_note }) => {
  const { data } = await paystackClient.post('/refund', {
    transaction,
    amount,
    merchant_note,
  });
  return data.data;
};

/**
 * Create a transfer recipient (for payouts).
 * @param {{type: string, name: string, account_number: string, bank_code: string, currency: string}} params
 */
const createTransferRecipient = async ({ type, name, account_number, bank_code, currency }) => {
  const { data } = await paystackClient.post('/transferrecipient', {
    type,
    name,
    account_number,
    bank_code,
    currency: currency || 'GHS',
  });
  return data.data;
};

/**
 * Initiate a transfer (payout).
 * @param {{source: string, amount: number, recipient: string, reason: string, reference: string}} params
 */
const initiateTransfer = async ({ source, amount, recipient, reason, reference }) => {
  const { data } = await paystackClient.post('/transfer', {
    source: source || 'balance',
    amount,
    recipient,
    reason,
    reference,
  });
  return data.data;
};

module.exports = {
  paystackClient,
  initializeTransaction,
  verifyTransaction,
  createRefund,
  createTransferRecipient,
  initiateTransfer,
};
