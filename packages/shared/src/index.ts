/** Shares product constants and validated API contracts across Express and React. */

// Express and React use Zod to agree on health and error response shapes.
import { z } from 'zod';

// Centralize the display name and tagline used in the product shell.
export const APP_NAME = 'ORQESTRA AI';
export const APP_TAGLINE = 'Orchestrating Intelligence. Automating Business.';

// Keep the role vocabulary as literal values so TypeScript can derive the Role union.
export const ROLES = ['OWNER', 'ADMIN', 'MANAGER', 'EMPLOYEE', 'VIEWER'] as const;
// Use the role list as the source for compile-time role values.
export type Role = (typeof ROLES)[number];

/** Liveness response: process is up. */
export const healthSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  version: z.string(),
  uptimeSeconds: z.number(),
});
// Infer the liveness payload type from the validator.
export type Health = z.infer<typeof healthSchema>;

// Restrict a measured check to up or down. Disabled checks use their own payload without latency.
export const checkStatusSchema = z.enum(['up', 'down']);

/** Readiness response: dependencies reachable. */
// Validate named check results, including intentionally disabled services.
export const readinessSchema = z.object({
  status: z.enum(['ready', 'degraded']),
  checks: z.record(z.string(), z.union([
    z.object({ status: checkStatusSchema, latencyMs: z.number(), error: z.string().optional() }),
    z.object({ status: z.literal('disabled') }),
  ])),
});
// Export the inferred payload for the API and dashboard.
export type Readiness = z.infer<typeof readinessSchema>;

// Define a consistent public error envelope with optional correlation ID and details.
export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().optional(),
    details: z.unknown().optional(),
  }),
});
// Infer the response type so it stays synchronized with validation.
export type ApiError = z.infer<typeof apiErrorSchema>;
