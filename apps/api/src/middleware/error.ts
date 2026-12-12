/** Turns API failures into a consistent public error response without leaking server exceptions. */

// Use Express handler types so this module matches the middleware lifecycle.
import type { ErrorRequestHandler, RequestHandler } from 'express';
// Recognize failures from Zod validation.
import { ZodError } from 'zod';
// Keep the response shape aligned with the shared contract.
import type { ApiError } from '@orqestra/shared';
// Recognize typed errors raised intentionally by application code.
import { AppError } from '../errors.js';

// Pass unmatched requests to the same error pipeline used by matched routes.
export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(AppError.notFound('Route not found'));
};

/** Central error middleware. Never leaks stack traces or internal messages for 5xx. */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // Start with a safe 500 response and include the request ID for correlation.
  const requestId = String(req.id ?? '');
  let status = 500;
  let body: ApiError['error'] = { code: 'INTERNAL_ERROR', message: 'Internal server error', requestId };

  // Expose reviewed client errors while leaving server errors on the generic 500 path.
  if (err instanceof AppError && err.httpStatus < 500) {
    status = err.httpStatus;
    body = { code: err.code, message: err.message, requestId, details: err.details };
  // Map invalid input to a 400 response with validation issue details.
  } else if (err instanceof ZodError) {
    status = 400;
    body = { code: 'VALIDATION_ERROR', message: 'Invalid request', requestId, details: err.issues };
  // Distinguish malformed JSON from an otherwise valid payload that exceeds the size limit.
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    body = { code: 'BAD_REQUEST', message: 'Malformed JSON body', requestId };
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    body = { code: 'PAYLOAD_TOO_LARGE', message: 'Request body too large', requestId };
  }

  // Log the occurrence without serializing an exception that could contain secrets.
  if (status >= 500) req.log?.error('unhandled error');
  res.status(status).json({ error: body } satisfies ApiError);
};
