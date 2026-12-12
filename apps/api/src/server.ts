/** Starts the Express HTTP server and owns its PostgreSQL and optionally enabled Redis connections. */

// Locate the root environment file from the server entry point.
import { resolve } from 'node:path';
// Load local environment variables without logging their values.
import { config } from 'dotenv';
// Use the Redis driver only for the explicitly enabled profile.
import { Redis } from 'ioredis';
// Build the database client through the DB workspace instead of configuring Prisma in Express.
import { createPrismaClient } from '@orqestra/db';
// Assemble Express routes and middleware independently of the live clients.
import { createApp } from './app.js';
// Validate environment values before starting any dependency connections.
import { loadEnv } from './config/env.js';
// Create a structured logger shared by HTTP and lifecycle code.
import { createLogger } from './config/logger.js';

// Read the ignored root .env file without emitting dotenv diagnostics.
config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

// Resolve settings and logging before opening resources.
const env = loadEnv();
const logger = createLogger(env);

// Always create a PostgreSQL client because PostgreSQL is required for API readiness.
const prisma = createPrismaClient(env.DATABASE_URL);
// Create Redis only when enabled. Bound connect and command waits and fail requests instead of queuing them while disconnected.
const redis = env.REDIS_ENABLED === 'true' ? new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  connectTimeout: 1500,
  commandTimeout: 1500,
}) : undefined;
// Log connection status with fixed messages because driver errors may contain connection details.
redis?.on('error', () => logger.warn('redis connection error'));
void redis?.connect().catch(() => logger.warn('redis unavailable at startup'));

// Pass real dependency checks to the HTTP layer. A null check represents a deliberately disabled service.
const app = createApp({
  logger,
  corsOrigin: env.CORS_ORIGIN,
  version: process.env.npm_package_version ?? '0.1.0',
  readinessChecks: {
    // Use a lightweight SQL round trip to verify connectivity independently of business data.
    database: async () => {
      await prisma.$queryRaw`SELECT 1`;
    },
    // Ping Redis only when a client exists so disabled and unavailable remain separate outcomes.
    redis: redis ? async () => {
      await redis.ping();
    } : null,
  },
});

// Bind HTTP only after assembling middleware and readiness checks.
const server = app.listen(env.PORT, () =>
  logger.info(`API listening on http://localhost:${env.PORT} (docs: /api/docs)`),
);

// Stop accepting HTTP connections and release the clients owned by this process when a signal arrives.
async function shutdown(signal: string) {
  logger.info({ signal }, 'shutting down');
  server.close();
  redis?.disconnect();
  // Handle database cleanup asynchronously without exposing the driver's error text.
  await prisma.$disconnect().catch(() => logger.warn('database disconnect failed'));
  process.exit(0);
}
// Handle both an interactive stop and an external termination signal.
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
