/**
 * VYORA backend entry point.
 *
 * Smart business, simplified.
 *
 * This file creates the Express application (JSON parsing, CORS, routes,
 * error handling), connects to MongoDB and starts listening.
 */
import express from 'express';
import cors from 'cors';

import env from './src/config/env.js';
import { connectDB, disconnectDB } from './src/config/db.js';
import apiRoutes from './src/routes/index.js';
import notFound from './src/middleware/notFound.js';
import errorHandler from './src/middleware/errorHandler.js';

const app = express();

// ---------------------------------------------------------------- middleware

// Allow the React frontend (Vite dev server on :5173 by default) to call the API.
// CORS_ORIGIN can hold one origin or a comma separated list.
const allowedOrigins =
  env.corsOrigin === '*'
    ? '*'
    : env.corsOrigin.split(',').map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));

// Parse JSON request bodies and simple form submissions.
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Tiny request logger - only in development, no extra dependency needed.
if (!env.isProduction) {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
  });
}

// ------------------------------------------------------------------- routes

app.use('/api', apiRoutes);

// A friendly root response so http://localhost:5000 is not a dead end.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VYORA API is running',
    data: { health: '/api/health' },
  });
});

// ------------------------------------------------------------ error handling

// Order matters: unmatched routes first, then the error handler.
app.use(notFound);
app.use(errorHandler);

// ------------------------------------------------------------------- startup

async function startServer() {
  if (env.usingFallbackMongoUri) {
    console.warn('MONGO_URI is not set - using the local default from src/config/env.js');
  }

  const connection = await connectDB();

  if (!connection) {
    console.warn(
      'Starting without MongoDB. The API will answer /api/health with "database": "disconnected".',
    );
  }

  const server = app.listen(env.port, () => {
    console.log(`VYORA API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`Health check: http://localhost:${env.port}/api/health`);
  });

  // Close the HTTP server and the database connection cleanly.
  const shutdown = async (signal) => {
    console.log(`\n${signal} received - shutting down VYORA API.`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

startServer();
