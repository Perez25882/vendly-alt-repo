const Dispute = require('./dispute.model');
const Order = require('../order/order.model');
const ApiError = require('../../utils/ApiError');
const { paginate, paginatedResponse } = require('../../utils/helpers');
const { uploadToCloudinary } = require('../../config/cloudinary');

/**
 * Dispute Service — create, manage, and resolve disputes.
 */

const create = async (userId, data) => {
  const order = await Order.findById(data.orderId);
  if (!order) throw ApiError.notFound('Order not found');

  const existing = await Dispute.findOne({ orderId: data.orderId, raisedBy: userId });
  if (existing) throw ApiError.conflict('A dispute already exists for this order');

  const dispute = await Dispute.create({
    orderId: data.orderId,
    raisedBy: userId,
    type: data.type,
    description: data.description,
    evidence: data.evidence || [],
  });

  return dispute;
};

const getById = async (disputeId) => {
  const dispute = await Dispute.findById(disputeId)
    .populate('orderId', 'orderNumber totalAmount status')
    .populate('raisedBy', 'fullName email');
  if (!dispute) throw ApiError.notFound('Dispute not found');
  return dispute;
};

const getAll = async (query) => {
  const { page, limit, skip, sort } = paginate(query);
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;

  const [disputes, total] = await Promise.all([
    Dispute.find(filter)
      .populate('orderId', 'orderNumber totalAmount')
      .populate('raisedBy', 'fullName email')
      .sort(sort).skip(skip).limit(limit),
    Dispute.countDocuments(filter),
  ]);

  return paginatedResponse(disputes, total, { page, limit });
};

const getByUser = async (userId, query) => {
  const { page, limit, skip, sort } = paginate(query);

  const [disputes, total] = await Promise.all([
    Dispute.find({ raisedBy: userId })
      .populate('orderId', 'orderNumber totalAmount status')
      .sort(sort).skip(skip).limit(limit),
    Dispute.countDocuments({ raisedBy: userId }),
  ]);

  return paginatedResponse(disputes, total, { page, limit });
};

const updateStatus = async (disputeId, data) => {
  const dispute = await Dispute.findById(disputeId);
  if (!dispute) throw ApiError.notFound('Dispute not found');

  if (data.status) dispute.status = data.status;
  if (data.resolution) dispute.resolution = data.resolution;
  if (data.adminNotes) dispute.adminNotes = data.adminNotes;

  await dispute.save();
  return dispute;
};

const addEvidence = async (disputeId, userId, files) => {
  const dispute = await Dispute.findOne({ _id: disputeId, raisedBy: userId });
  if (!dispute) throw ApiError.notFound('Dispute not found or not owned by you');

  const urls = [];
  for (const file of files) {
    const result = await uploadToCloudinary(file.buffer, 'vendly/disputes');
    urls.push(result.url);
  }

  dispute.evidence.push(...urls);
  await dispute.save();
  return dispute;
};

module.exports = { create, getById, getAll, getByUser, updateStatus, addEvidence };
