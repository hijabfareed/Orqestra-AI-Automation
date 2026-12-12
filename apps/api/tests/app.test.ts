/** Exercises the Express API in process using injected dependency probes and synthetic validation fixtures. */

// Use Supertest to send HTTP requests to Express without starting the live server.
import request from 'supertest';
// Use Vitest to group scenarios, run each test and assert the returned behavior.
import { describe, expect, it } from 'vitest';
// Check that observed HTTP bodies conform to the public shared schemas.
import { healthSchema, readinessSchema } from '@orqestra/shared';
// Instantiate the same Express middleware stack used by the server.
import { createApp } from '../src/app.js';
// Keep HTTP logging silent for deterministic tests.
import { createLogger } from '../src/config/logger.js';
// Test configuration parsing independently of local credentials.
import { loadEnv } from '../src/config/env.js';

// Create a quiet test logger and a reusable app fixture with injected callbacks or disabled checks.
const logger = createLogger({ LOG_LEVEL: 'info', NODE_ENV: 'test' });
const build = (checks: Record<string, (() => Promise<void>) | null> = {}) =>
  createApp({
    logger,
    corsOrigin: 'http://localhost:5173',
    version: '0.0.0-test',
    readinessChecks: checks,
  });

// Cover process liveness, successful probes, sanitized failures and timeouts.
describe('health', () => {
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('GET /api/v1/health returns liveness', async () => {
    const res = await request(build()).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(healthSchema.parse(res.body).status).toBe('ok');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('readiness is 200 when all checks pass', async () => {
    const res = await request(build({ database: async () => {}, redis: async () => {} })).get(
      '/api/v1/health/ready',
    );
    expect(res.status).toBe(200);
    expect(readinessSchema.parse(res.body).status).toBe('ready');
  });

  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('readiness is 503 and reports the failing dependency', async () => {
    const res = await request(
      build({
        database: async () => {},
        redis: async () => {
          throw new Error('secret driver details');
        },
      }),
    ).get('/api/v1/health/ready');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.checks.redis).toMatchObject({ status: 'down', error: 'Dependency unavailable' });
    expect(res.text).not.toContain('secret driver details');
    expect(res.body.checks.database.status).toBe('up');
  });

  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('reports disabled Redis separately and requires PostgreSQL', async () => {
    const healthy = await request(build({ database: async () => {}, redis: null })).get('/api/v1/health/ready');
    expect(healthy.status).toBe(200);
    expect(readinessSchema.parse(healthy.body).checks.redis).toEqual({ status: 'disabled' });

    const degraded = await request(build({ database: async () => { throw new Error(); }, redis: null }))
      .get('/api/v1/health/ready');
    expect(degraded.status).toBe(503);
    expect(degraded.body.checks.database.status).toBe('down');
    expect(degraded.body.checks.redis.status).toBe('disabled');
  });

  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('readiness times out slow checks', async () => {
    const res = await request(build({ slow: () => new Promise(() => {}) })).get(
      '/api/v1/health/ready',
    );
    expect(res.status).toBe(503);
    expect(res.body.checks.slow.error).toBe('Dependency unavailable');
  }, 5000);
});

// Verify standard client error envelopes and ensure parse failures hide implementation details.
describe('error handling', () => {
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('returns a structured 404', async () => {
    const res = await request(build()).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatchObject({ code: 'NOT_FOUND' });
    expect(res.body.error.requestId).toBeTruthy();
  });

  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('returns 400 for malformed JSON without leaking internals', async () => {
    const res = await request(build())
      .post('/api/v1/health')
      .set('content-type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
    expect(JSON.stringify(res.body)).not.toMatch(/stack/);
  });
});

// Check that the generated contract includes the supported health routes.
describe('openapi', () => {
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('serves a valid spec containing the health paths', async () => {
    const res = await request(build()).get('/api/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.1.0');
    expect(Object.keys(res.body.paths)).toEqual(
      expect.arrayContaining(['/api/v1/health', '/api/v1/health/ready']),
    );
  });
});

// Exercise security headers on both JSON routes and the Swagger UI.
describe('security headers', () => {
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('sets helmet headers and hides x-powered-by', async () => {
    const res = await request(build()).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('keeps security headers on Swagger and OpenAPI', async () => {
    for (const path of ['/api/docs/', '/api/openapi.json']) {
      const res = await request(build()).get(path);
      expect(res.status).toBe(200);
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['content-security-policy']).toContain("script-src 'self'");
    }
  });
});

// Use synthetic settings to test required keys and the optional Redis configuration.
describe('env', () => {
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('fails fast on missing required variables', () => {
    expect(() => loadEnv({ NODE_ENV: 'test' })).toThrow(/DATABASE_URL/);
  });
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('applies defaults', () => {
    const env = loadEnv({ DATABASE_URL: 'postgresql://localhost/test' });
    expect(env.PORT).toBe(4000);
    expect(env.REDIS_ENABLED).toBe('false');
  });
  // Run a focused scenario and assert the status, payload or configuration contract it describes.
  it('requires a valid Redis URL only when enabled', () => {
    const base = { DATABASE_URL: 'postgresql://localhost/test', REDIS_ENABLED: 'true' };
    expect(() => loadEnv(base)).toThrow(/REDIS_URL/);
    expect(() => loadEnv({ ...base, REDIS_URL: 'https://localhost' })).toThrow(/REDIS_URL/);
    expect(loadEnv({ ...base, REDIS_URL: 'redis://localhost:6379' }).REDIS_ENABLED).toBe('true');
  });
});
