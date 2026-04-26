const Payout = require('./payout.model');
const Client = require('../client/client.model');
const Reseller = require('../reseller/reseller.model');
const ApiError = require('../../utils/ApiError');
const paystack = require('../../config/paystack');
const { paginate, paginatedResponse, generatePaystackRef } = require('../../utils/helpers');
const { PAYOUT_STATUS } = require('../../config/constants');

/**
 * Payout Service — payout requests, processing, and history.
 */

const requestPayout = async (userId, userType, amount, method, accountDetails) => {
  // Verify available balance
  let balance = 0;
  if (userType === 'client') {
    const client = await Client.findOne({ userId });
    if (!client) throw ApiError.notFound('Client profile not found');
    balance = client.totalEarnings;
  } else {
    const reseller = await Reseller.findOne({ userId });
    if (!reseller) throw ApiError.notFound('Reseller profile not found');
    balance = reseller.totalEarnings;
  }

  if (amount > balance) {
    throw ApiError.badRequest(`Insufficient balance. Available: GHS ${balance.toFixed(2)}`);
  }

  const payout = await Payout.create({
    userId,
    userType,
    amount,
    method,
    accountDetails,
    reference: generatePaystackRef(),
    status: PAYOUT_STATUS.PENDING,
  });

  return payout;
};

const getPayouts = async (userId, query) => {
  const { page, limit, skip, sort } = paginate(query);

  const [payouts, total] = await Promise.all([
    Payout.find({ userId }).sort(sort).skip(skip).limit(limit),
    Payout.countDocuments({ userId }),
  ]);

  return paginatedResponse(payouts, total, { page, limit });
};

const processPayout = async (payoutId) => {
  const payout = await Payout.findById(payoutId);
  if (!payout) throw ApiError.notFound('Payout not found');
  if (payout.status !== PAYOUT_STATUS.PENDING) {
    throw ApiError.badRequest(`Payout is already in '${payout.status}' status`);
  }

  payout.status = PAYOUT_STATUS.PROCESSING;
  await payout.save();

  try {
    // Create transfer recipient
    const recipient = await paystack.createTransferRecipient({
      type: payout.method === 'mobile_money' ? 'mobile_money' : 'nuban',
      name: payout.accountDetails.accountName,
      account_number: payout.method === 'mobile_money'
        ? payout.accountDetails.mobileNumber
        : payout.accountDetails.accountNumber,
      bank_code: payout.accountDetails.bankCode || payout.accountDetails.provider,
      currency: 'GHS',
    });

    payout.paystackRecipientCode = recipient.recipient_code;

    // Initiate transfer
    await paystack.initiateTransfer({
      source: 'balance',
      amount: Math.round(payout.amount * 100),
      recipient: recipient.recipient_code,
      reason: `Vendly payout - ${payout.reference}`,
      reference: payout.reference,
    });

    payout.status = PAYOUT_STATUS.COMPLETED;
    payout.processedAt = new Date();
    await payout.save();

    // Deduct from user earnings
    if (payout.userType === 'client') {
      await Client.updateOne({ userId: payout.userId }, { $inc: { totalEarnings: -payout.amount } });
    } else {
      await Reseller.updateOne({ userId: payout.userId }, { $inc: { totalEarnings: -payout.amount } });
    }

    return payout;
  } catch (err) {
    payout.status = PAYOUT_STATUS.FAILED;
    payout.failureReason = err.message;
    await payout.save();
    throw ApiError.internal(`Payout processing failed: ${err.message}`);
  }
};

const getPendingPayouts = async (query) => {
  const { page, limit, skip } = paginate(query);

  const [payouts, total] = await Promise.all([
    Payout.find({ status: PAYOUT_STATUS.PENDING })
      .populate('userId', 'fullName email')
      .sort({ createdAt: 1 })
      .skip(skip).limit(limit),
    Payout.countDocuments({ status: PAYOUT_STATUS.PENDING }),
  ]);

  return paginatedResponse(payouts, total, { page, limit });
};

const getPayoutStats = async () => {
  const stats = await Payout.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  const result = {};
  for (const s of stats) {
    result[s._id] = { count: s.count, totalAmount: s.totalAmount };
  }
  return result;
};

module.exports = { requestPayout, getPayouts, processPayout, getPendingPayouts, getPayoutStats };
