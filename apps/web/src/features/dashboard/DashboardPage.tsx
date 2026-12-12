/** Displays live API dependency readiness and lets the user refresh it without leaving the dashboard. */

// Use TanStack Query to cache, poll and refresh server state.
import { useQuery } from '@tanstack/react-query';
// Use icons to distinguish available, unavailable, disabled and refreshing states.
import { CheckCircle2, MinusCircle, RefreshCw, XCircle } from 'lucide-react';
// Validate the JSON at the browser boundary before rendering it.
import { readinessSchema, type Readiness } from '@orqestra/shared';
// Reuse the shared styled button for manual refresh.
import { Button } from '@/components/ui/button';
// Combine conditional Tailwind classes for the refresh animation.
import { cn } from '@/lib/utils';

/** Readiness returns a meaningful body on 503, so parse it instead of treating non-2xx as failure. */
async function fetchReadiness(): Promise<Readiness> {
  // Request readiness as JSON and validate the parsed body, including meaningful HTTP 503 responses.
  const res = await fetch('/api/v1/health/ready', { headers: { Accept: 'application/json' } });
  const body: unknown = await res.json().catch(() => null);
  const parsed = readinessSchema.safeParse(body);
  // Treat malformed or unexpected responses as query errors rather than rendering incorrect health data.
  if (!parsed.success) throw new Error(`API returned an unexpected response (${res.status})`);
  return parsed.data;
}

// Render the status page and let React Query manage loading, data and errors.
export function DashboardPage() {
  // Poll for actual dependency status and expose refetch for the user-triggered refresh.
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['readiness'],
    queryFn: fetchReadiness,
    refetchInterval: 15_000,
    retry: false,
  });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Business metrics arrive with the CRM and analytics modules (Phases 4 and 8).
          </p>
        </div>
      </div>

      <section aria-labelledby="system-status" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="system-status" className="text-base font-semibold">
            System status
          </h2>
          <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} aria-hidden />
            Refresh
          </Button>
        </div>

        {isLoading && (
          <div className="space-y-2" aria-busy="true" aria-label="Loading system status">
            <div className="h-10 animate-pulse rounded-lg bg-surface-2" />
            <div className="h-10 animate-pulse rounded-lg bg-surface-2" />
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
            Cannot reach the API. Is it running (npm run dev)? {error.message}
          </p>
        )}

        {data && (
          <ul className="divide-y divide-border">
            {Object.entries(data.checks).map(([name, check]) => (
              <li key={name} className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-2 capitalize">
                  {check.status === 'disabled' ? (
                    <MinusCircle className="h-4 w-4 text-muted-foreground" aria-hidden />
                  ) : check.status === 'up' ? (
                    <CheckCircle2 className="h-4 w-4 text-success" aria-hidden />
                  ) : (
                    <XCircle className="h-4 w-4 text-danger" aria-hidden />
                  )}
                  {name}
                </span>
                <span className="text-muted-foreground">
                  {check.status === 'disabled' ? 'Disabled' : check.status === 'up' ? `${check.latencyMs} ms` : (check.error ?? 'Down')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
