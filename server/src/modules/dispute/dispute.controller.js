const disputeService = require('./dispute.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const create = asyncHandler(async (req, res) => {
  const dispute = await disputeService.create(req.user._id, req.body);
  ApiResponse.created(dispute, 'Dispute raised').send(res);
});

const getAll = asyncHandler(async (req, res) => {
  const result = await disputeService.getAll(req.query);
  ApiResponse.ok(result).send(res);
});

const getMyDisputes = asyncHandler(async (req, res) => {
  const result = await disputeService.getByUser(req.user._id, req.query);
  ApiResponse.ok(result).send(res);
});

const getById = asyncHandler(async (req, res) => {
  const dispute = await disputeService.getById(req.params.id);
  ApiResponse.ok(dispute).send(res);
});

const updateStatus = asyncHandler(async (req, res) => {
  const dispute = await disputeService.updateStatus(req.params.id, req.body);
  ApiResponse.ok(dispute, 'Dispute updated').send(res);
});

const addEvidence = asyncHandler(async (req, res) => {
  const dispute = await disputeService.addEvidence(req.params.id, req.user._id, req.files || []);
  ApiResponse.ok(dispute, 'Evidence added').send(res);
});

module.exports = { create, getAll, getMyDisputes, getById, updateStatus, addEvidence };
