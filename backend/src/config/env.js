/**
 * Environment configuration for the VYORA backend.
 *
 * Every value comes from the .env file (loaded by dotenv) with a safe
 * development fallback, so a new developer can start the server without
 * editing any code. Secrets are NEVER written here - only read.
 */
import dotenv from 'dotenv';

// Load backend/.env into process.env (does nothing if the file is missing).
dotenv.config({ quiet: true });

/** Convert a value to a number, falling back when it is not a valid number. */
const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: toNumber(process.env.PORT, 5000),
  // Local development fallback only - it contains no credentials.
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vyora?replicaSet=rs0',
  usingFallbackMongoUri: !process.env.MONGO_URI,
  // "*" allows any origin (handy for the Vite dev server), or a comma
  // separated list such as "http://localhost:5173,https://vyora.app".
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

export default env;
