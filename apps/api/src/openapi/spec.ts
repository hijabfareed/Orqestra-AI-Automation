/** Builds the OpenAPI 3.1 document for the public health endpoints. */

// Use the OpenAPI registry to collect routes and the generator to publish a document.
import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
// Use the same Zod library as the shared response validators.
import { z } from 'zod';
// Reuse the runtime response schemas so clients see the same contract the API implements.
import { apiErrorSchema, healthSchema, readinessSchema } from '@orqestra/shared';

// Enable OpenAPI generation before registering routes.
extendZodWithOpenApi(z);

/** Modules register their routes here as they are added; the spec is generated from the same Zod schemas. */
export function buildOpenApiDocument(version: string) {
  // Start a fresh registry for each document so registrations do not accumulate.
  const registry = new OpenAPIRegistry();

  // Describe this health route and the schema its response uses.
  registry.registerPath({
    method: 'get',
    path: '/api/v1/health',
    tags: ['System'],
    summary: 'Liveness probe',
    responses: {
      200: {
        description: 'Process is running',
        content: { 'application/json': { schema: healthSchema } },
      },
      500: {
        description: 'Standard error response',
        content: { 'application/json': { schema: apiErrorSchema } },
      },
    },
  });
  // Describe this health route and the schema its response uses.
  registry.registerPath({
    method: 'get',
    path: '/api/v1/health/ready',
    tags: ['System'],
    summary: 'Readiness probe (database and Redis)',
    responses: {
      200: {
        description: 'All enabled dependencies reachable. Optional services may be disabled.',
        content: { 'application/json': { schema: readinessSchema } },
      },
      503: {
        description: 'A dependency is down',
        content: { 'application/json': { schema: readinessSchema } },
      },
    },
  });
  // Shared schemas are created before extendZodWithOpenApi runs, so reference them directly
  // in responses rather than registering named components via .openapi().

  // Combine registered routes with API metadata and a relative server URL.
  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'ORQESTRA AI API',
      version,
      description: 'Orchestrating Intelligence. Automating Business.',
    },
    servers: [{ url: '/' }],
  });
}
