// Resolves and removes files only when their paths stay inside the upload directory.
const fs = require('fs');
const path = require('path');
const ApiError = require('./ApiError');
const env = require('../config/env');

const serverRoot = path.resolve(__dirname, '../..');
const uploadRoot = path.resolve(serverRoot, env.uploadDir);

function resolveStoredFilePath(storedPath) {
  if (typeof storedPath !== 'string' || !storedPath.trim()) {
    throw new ApiError(500, 'Stored document path is invalid.');
  }

  const resolvedPath = path.resolve(serverRoot, storedPath);
  const relativePath = path.relative(uploadRoot, resolvedPath);
  if (!relativePath || relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    throw new ApiError(500, 'Stored document path is outside the upload directory.');
  }
  return resolvedPath;
}

async function removeStoredFile(storedPath) {
  await fs.promises.unlink(resolveStoredFilePath(storedPath));
}

function getStoredRelativePath(absolutePath) {
  const relativePath = path.relative(serverRoot, absolutePath);
  resolveStoredFilePath(relativePath);
  return relativePath;
}

module.exports = { resolveStoredFilePath, removeStoredFile, getStoredRelativePath };
