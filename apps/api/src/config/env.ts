/** Validates API startup configuration before creating database or Redis clients. */

// Use Zod schemas to turn environment strings into checked startup settings.
import { z } from 'zod';

// Validate the runtime mode, HTTP port, allowed origins, log level and PostgreSQL URL. Require a Redis URL only when Redis is enabled.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
}).and(z.discriminatedUnion('REDIS_ENABLED', [
  z.object({ REDIS_ENABLED: z.literal('false').default('false') }),
  z.object({ REDIS_ENABLED: z.literal('true'), REDIS_URL: z.url({ protocol: /^rediss?$/ }) }),
]));

// Derive the TypeScript shape from the validator so changes to configuration stay in sync.
export type Env = z.infer<typeof envSchema>;

/** Validates environment variables once at startup; fails fast with a readable message. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  // Default to PostgreSQL-only mode and parse settings before the server opens a network connection.
  const parsed = envSchema.safeParse({ ...source, REDIS_ENABLED: source.REDIS_ENABLED ?? 'false' });
  // Report the keys and validation messages without printing supplied values.
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  // Return typed, validated settings for the server entry point.
  return parsed.data;
}
