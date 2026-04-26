/**
 * Wraps an async Express route handler to catch rejected promises
 * and forward them to Express error-handling middleware.
 *
 * Eliminates try/catch boilerplate in every controller.
 *
 * @param {Function} fn - Async route handler (req, res, next) => Promise
 * @returns {Function} Express middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
