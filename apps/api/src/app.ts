/** Composes security middleware, API documentation and versioned health routes for Express. */

// Generate a correlation ID for requests that do not provide one.
import { randomUUID } from 'node:crypto';
// Restrict browser access to configured origins.
import cors from 'cors';
// Use Express to compose middleware and routes.
import express, { type Express } from 'express';
// Apply defensive HTTP headers before serving application content.
import helmet from 'helmet';
// Use the logger interface without requiring a runtime Pino import here.
import type { Logger } from 'pino';
// Attach request-level logs and correlation IDs.
import { pinoHttp } from 'pino-http';
// Serve the interactive Swagger interface.
import swaggerUi from 'swagger-ui-express';
// Generate the JSON contract from the shared API schemas.
import { buildOpenApiDocument } from './openapi/spec.js';
// Handle unmatched paths and exceptions consistently.
import { errorHandler, notFoundHandler } from './middleware/error.js';
// Mount liveness and readiness with the injected checks.
import { healthRouter, type ReadinessCheck } from './routes/health.js';

// Describe the logger, origin settings, version and checks supplied by the server or tests.
export interface AppDeps {
  logger: Logger;
  corsOrigin: string;
  version: string;
  readinessChecks: Record<string, ReadinessCheck | null>;
}

// Return an Express application without opening a listener, which lets Supertest test it directly.
export function createApp({ logger, corsOrigin, version, readinessChecks }: AppDeps): Express {
  // Hide the server framework header to reduce unnecessary implementation disclosure.
  const app = express();
  app.disable('x-powered-by');

  // Assign a request ID and return it to the caller for safe troubleshooting.
  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        // Reuse a bounded supplied ID or generate one when it is absent.
        const id =
          (req.headers['x-request-id'] as string | undefined)?.slice(0, 100) || randomUUID();
        res.setHeader('x-request-id', id);
        return id;
      },
    }),
  );

  // Apply standard security headers to the API and its documentation.
  app.use(helmet());
  // Swagger UI uses inline styles. Keep its CSP exception scoped to its own routes.
  // Generate the contract once per app instance and use the same document for both outputs.
  const openApiDocument = buildOpenApiDocument(version);
  app.get('/api/openapi.json', (_req, res) => res.json(openApiDocument));
  // Assign a request ID and return it to the caller for safe troubleshooting.
  app.use(
    '/api/docs',
    // Permit the styles Swagger needs only on its route while keeping the default script restrictions.
    helmet.contentSecurityPolicy({
      directives: { styleSrc: ["'self'", "'unsafe-inline'"], upgradeInsecureRequests: null },
    }),
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument),
  );
  // Use configured origins and cap JSON bodies before the application reads them.
  app.use(cors({ origin: corsOrigin.split(',').map((o) => o.trim()), credentials: true }));
  // Assign a request ID and return it to the caller for safe troubleshooting.
  app.use(express.json({ limit: '1mb' }));

  // Mount versioned routes before the 404 and central error middleware.
  app.use('/api/v1', healthRouter({ version, checks: readinessChecks }));

  // Assign a request ID and return it to the caller for safe troubleshooting.
  app.use(notFoundHandler);
  // Assign a request ID and return it to the caller for safe troubleshooting.
  app.use(errorHandler);
  return app;
}
