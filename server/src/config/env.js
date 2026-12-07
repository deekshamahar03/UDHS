// Loads and validates server configuration in one place.
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number between 1 and 65535.');
}

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters.');
}
if (isProduction && jwtSecret.includes('replace_with')) {
  throw new Error('Set a private JWT_SECRET before running in production.');
}

const mongoUri = process.env.MONGO_URI || (isProduction ? '' : 'mongodb://127.0.0.1:27017/udhs');
if (!mongoUri) {
  throw new Error('MONGO_URI must be set before running in production.');
}

if (isProduction) {
  let databaseUrl;
  try {
    databaseUrl = new URL(mongoUri);
  } catch {
    throw new Error('MONGO_URI must be a valid MongoDB connection string.');
  }
  if (['localhost', '127.0.0.1', '[::1]'].includes(databaseUrl.hostname)) {
    throw new Error('MONGO_URI must point to a remote database in production.');
  }
}

const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 10);
if (!Number.isFinite(maxFileSizeMb) || maxFileSizeMb <= 0) {
  throw new Error('MAX_FILE_SIZE_MB must be a positive number.');
}

const configuredClientUrl = process.env.CLIENT_URL || (isProduction ? '' : 'http://localhost:5173');
if (!configuredClientUrl) {
  throw new Error('CLIENT_URL must be set before running in production.');
}

let clientUrl;
try {
  const parsedClientUrl = new URL(configuredClientUrl);
  if (!['http:', 'https:'].includes(parsedClientUrl.protocol)
    || parsedClientUrl.pathname !== '/'
    || parsedClientUrl.search
    || parsedClientUrl.hash) {
    throw new Error();
  }
  if (isProduction && ['localhost', '127.0.0.1', '[::1]'].includes(parsedClientUrl.hostname)) {
    throw new Error();
  }
  clientUrl = parsedClientUrl.origin;
} catch {
  throw new Error('CLIENT_URL must be a valid frontend origin (for example, https://your-app.vercel.app).');
}

module.exports = Object.freeze({
  port,
  nodeEnv,
  mongoUri,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl,
  maxFileSizeBytes: Math.floor(maxFileSizeMb * 1024 * 1024),
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
});
