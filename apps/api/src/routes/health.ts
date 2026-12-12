/** Defines liveness and readiness endpoints without giving HTTP callers access to database errors. */

// Mount health endpoints as an Express router under the API prefix.
import { Router } from 'express';
// Use shared response types so the API, dashboard and OpenAPI agree.
import type { Health, Readiness } from '@orqestra/shared';

// A check resolves after a real probe succeeds and rejects when the dependency is unavailable.
export type ReadinessCheck = () => Promise<void>;

// Accept the build version, named checks and an optional HTTP wait limit. Null represents a disabled check.
export interface HealthDeps {
  version: string;
  checks: Record<string, ReadinessCheck | null>;
  checkTimeoutMs?: number;
}

// Limit how long an HTTP request waits for an asynchronous probe. The driver owns cancellation and query limits.
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    // Reject after the deadline if the underlying probe has not settled.
    const t = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
    // Clear the pending timer when the probe resolves or rejects to avoid leaving unnecessary timers behind.
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

// Build reusable routes from injected dependencies so tests can supply controlled probes.
export function healthRouter({ version, checks, checkTimeoutMs = 2000 }: HealthDeps): Router {
  const router = Router();

  // Return process liveness without touching external services.
  router.get('/health', (_req, res) => {
    const body: Health = {
      status: 'ok',
      service: 'orqestra-api',
      version,
      uptimeSeconds: Math.round(process.uptime()),
    };
    res.json(body);
  });

  // Run configured checks concurrently so a slow dependency does not delay unrelated probes.
  router.get('/health/ready', async (_req, res) => {
    const results: Readiness['checks'] = {};
    await Promise.all(
      Object.entries(checks).map(async ([name, check]) => {
        // Report disabled services without performing a probe or assigning a measured latency.
        if (check === null) {
          results[name] = { status: 'disabled' };
          return;
        }
        // Measure elapsed time for checks that actually run.
        const start = performance.now();
        try {
          await withTimeout(check(), checkTimeoutMs);
          results[name] = { status: 'up', latencyMs: Math.round(performance.now() - start) };
        // Use fixed public error text because driver errors can expose infrastructure or credentials.
        } catch {
          results[name] = {
            status: 'down',
            latencyMs: Math.round(performance.now() - start),
            error: 'Dependency unavailable',
          };
        }
      }),
    );
    // Return 503 if any enabled check failed. Disabled checks do not count as failures.
    const ready = Object.values(results).every((r) => r.status !== 'down');
    const body: Readiness = { status: ready ? 'ready' : 'degraded', checks: results };
    res.status(ready ? 200 : 503).json(body);
  });

  return router;
}
