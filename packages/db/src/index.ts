/** Provides the server-side Prisma client and generated model types to backend workspaces. */

// Connect Prisma to PostgreSQL through the node-postgres driver adapter.
import { PrismaPg } from '@prisma/adapter-pg';
// Use the generated client to issue typed queries for this schema.
import { PrismaClient } from './generated/client';

// Expose generated types and enums through the database workspace boundary.
export * from './generated/client';

/** Creates a Prisma client using the pg driver adapter (required by Prisma 7). */
export function createPrismaClient(connectionString: string): PrismaClient {
  // Pass the server-only connection string to the adapter and bound connection and statement wait times.
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 1500, statement_timeout: 1500 }),
  });
}
