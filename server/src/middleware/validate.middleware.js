const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Validation middleware — runs after express-validator check chains.
 * Collects all validation errors and throws a single ApiError.
 */
const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
      value: e.value,
    }));
    throw ApiError.badRequest('Validation failed', formatted);
  }
  next();
};

module.exports = validate;
