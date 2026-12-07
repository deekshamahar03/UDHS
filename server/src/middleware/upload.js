// Stores only approved documents using randomized names and the configured size limit.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const serverRoot = path.resolve(__dirname, '../..');
const uploadRoot = path.resolve(serverRoot, env.uploadDir);
const allowedTypes = {
  '.pdf': ['application/pdf'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.png': ['image/png'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
};

const storage = multer.diskStorage({
  destination(req, file, callback) {
    const directory = path.join(uploadRoot, req.params.handoverId);
    fs.mkdir(directory, { recursive: true }, (error) => callback(error, directory));
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

function fileFilter(req, file, callback) {
  const extension = path.extname(file.originalname).toLowerCase();
  const validMimeTypes = allowedTypes[extension];
  if (!validMimeTypes || !validMimeTypes.includes(file.mimetype.toLowerCase())) {
    return callback(new ApiError(400, 'Unsupported file type. Upload a PDF, DOC, DOCX, PNG, JPG, or JPEG file.'));
  }
  return callback(null, true);
}

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.maxFileSizeBytes, files: 1 },
});
