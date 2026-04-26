const multer = require('multer');
const ApiError = require('../utils/ApiError');

/**
 * Multer config — memory storage for Cloudinary pipeline.
 * Files never touch disk; they go buffer → Cloudinary stream.
 */
const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(ApiError.badRequest(`File type '${file.mimetype}' not allowed. Accepted: JPEG, PNG, WebP, GIF`), false);
  }
};

/**
 * Upload middleware for single image.
 * @param {string} fieldName - Form field name
 */
const uploadSingle = (fieldName) =>
  multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  }).single(fieldName);

/**
 * Upload middleware for multiple images.
 * @param {string} fieldName - Form field name
 * @param {number} maxCount - Maximum number of files
 */
const uploadMultiple = (fieldName, maxCount = 10) =>
  multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  }).array(fieldName, maxCount);

module.exports = { uploadSingle, uploadMultiple };
