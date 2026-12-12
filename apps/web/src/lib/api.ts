import { apiErrorSchema } from '@orqestra/shared';

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
  }
}

/** Minimal typed fetch wrapper. Auth headers are added here in Phase 2. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
  });
  const body: unknown = await res.json().catch(() => null);
  // Readiness returns a useful body on 503, so callers can opt in via the status in the error.
  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(body);
    throw new ApiRequestError(
      parsed.success ? parsed.data.error.message : `Request failed (${res.status})`,
      res.status,
      parsed.success ? parsed.data.error.code : undefined,
    );
  }
  return body as T;
}
