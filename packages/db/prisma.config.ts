/** Configures Prisma CLI paths and validates the migration targets before Prisma connects. */

// Resolve the root environment file relative to this module, independent of the terminal directory.
import { resolve } from 'node:path';
// Load local settings into the CLI process without echoing their values.
import { config } from 'dotenv';
// Use Prisma's typed configuration helper for schema, migrations and datasource settings.
import { defineConfig } from 'prisma/config';

// Load the ignored root environment file while allowing environment variables supplied by the caller.
config({ path: resolve(import.meta.dirname, '../../.env'), quiet: true });

// Read the database name from a configured URL. Return only the decoded name so validation never exposes credentials.
function databaseName(value: string | undefined, key: string): string {
  try {
    // Parse the URL first, then require a PostgreSQL protocol, host and explicit database name.
    const url = new URL(value ?? '');
    if (['postgres:', 'postgresql:'].includes(url.protocol) && url.hostname && url.pathname.length > 1) {
      return decodeURIComponent(url.pathname.slice(1));
    }
  } catch {
    // URL parsing errors can contain the input.
  }
  throw new Error(`${key} must be a PostgreSQL URL with an explicit database name`);
}

// Read the application and scratch database URLs separately before validating the primary target.
const url = process.env.DATABASE_URL;
const shadowDatabaseUrl = process.env.SHADOW_DATABASE_URL;
const primaryName = databaseName(url, 'DATABASE_URL');
// Require a dedicated scratch database for migration authoring so Prisma does not need permission to create one.
if (process.argv.slice(2).join(' ').match(/(?:^|\s)migrate\s+dev(?:\s|$)/) && !shadowDatabaseUrl) {
  throw new Error('SHADOW_DATABASE_URL is required for migrate dev');
}
// Reject matching database names even when their connection strings differ.
if (shadowDatabaseUrl && databaseName(shadowDatabaseUrl, 'SHADOW_DATABASE_URL') === primaryName) {
  throw new Error('The shadow database must have a different database name');
}

// Tell Prisma where to find the model, checked-in SQL history and seed command, and which datasource to use.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url, shadowDatabaseUrl },
});
