/**
 * Health check controller.
 *
 * Kept intentionally dependency-free so it always answers, even when MongoDB
 * is unreachable - the database field tells the truth about the connection.
 */
import env from '../config/env.js';
import { getDatabaseStatus } from '../config/db.js';

export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    message: 'VYORA API is running',
    data: {
      service: 'vyora-backend',
      status: 'ok',
      environment: env.nodeEnv,
      database: getDatabaseStatus(),
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString(),
    },
  });
}
