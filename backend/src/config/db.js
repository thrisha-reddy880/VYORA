/**
 * MongoDB connection module.
 *
 * All database access in VYORA goes through Mongoose, and this is the only
 * place where the connection is opened or closed.
 */
import mongoose from 'mongoose';
import env from './env.js';

// Reject queries that use fields not defined in the schema.
mongoose.set('strictQuery', true);

/** Human readable names for mongoose.connection.readyState. */
const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB.
 *
 * Resolves with the mongoose connection on success, or null on failure.
 * Returning null (instead of throwing) lets the server keep running in a
 * degraded state so /api/health can still be used while MongoDB is down.
 */
export async function connectDB() {
  try {
    const connection = await mongoose.connect(env.mongoUri, {
      // Fail fast instead of hanging for 30 seconds when the database is down.
      serverSelectionTimeoutMS: 5000,
    });

    console.log(
      `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`,
    );

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });

    return connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    return null;
  }
}

/** Current database status as a readable string, used by the health check. */
export function getDatabaseStatus() {
  return CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown';
}

/** Close the connection gracefully (used on shutdown). */
export async function disconnectDB() {
  await mongoose.connection.close();
  console.log('MongoDB connection closed.');
}
