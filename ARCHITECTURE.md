# Orqestra AI architecture

[Product requirements](SPEC.md) define behavior. [Progress](PROGRESS.md) records observations. [Detailed system design](docs/architecture.md) and [agent design](docs/agent-architecture.md) describe proposed internals.

## Running foundation

The React shell calls the Express health API via the Vite development proxy. Express uses a process-only liveness probe and readiness checks backed by Prisma/pg and ioredis. Shared Zod schemas define public health and error payloads. PostgreSQL models exist as schema definitions. Native PostgreSQL readiness is verified. Redis is disabled for the local profile, and the failure path has been exercised with an unreachable endpoint.

## Boundaries and responsibility

- `apps/web` imports `packages/shared` and calls REST over HTTP. It presents capabilities without acting as an authorization boundary.
- `apps/api` owns HTTP authentication, request context, controllers and service composition. The planned worker entry point belongs here until a separate deployment decision.
- `packages/db` owns Prisma schemas, migrations and client construction. Only repositories in the trusted service layer query the database.
- Planned `packages/ai-engine` owns providers, run planning, agent routing, workflow execution and retrieval. Tool calls use explicit injected service contracts. Shared schemas belong in `packages/shared`.
- Planned `packages/mcp-server` adapts protocol sessions to the same services used by REST and agents. It must have no import path that gives tool handlers direct Prisma access. Choose a service export or composition boundary before adding the package and prevent cycles with the API.
- Keep provider calls outside database transactions. Validate model input and output boundaries, use transactional commits for related state, and persist effect identifiers before retrying. The LLM chooses among authorized capabilities.

## PostgreSQL-first profile

Phase 1 makes PostgreSQL the only required data service before background features. Express validates the Redis URL and creates, probes and shuts down the Redis client only when enabled. The API and dashboard report intentionally disabled Redis as disabled. Readiness returns 503 when an enabled dependency is unavailable. Liveness stays independent of both services. Future queue entry points must report an unavailable response when disabled.

Phase 10 verifies pgvector and ingestion through bounded local execution if needed. Phase 11 promotes ingestion and workflows to durable Redis/BullMQ processing. Approve temporary ingestion behavior before implementation and keep index activation atomic.

## Provider-independent inference

Keep provider and model configuration in the backend. Gate structured output, embedding, streaming and tool calls by capability. Validate API and model inputs and outputs at the boundary, record token usage and bounded retry outcomes, and enforce quota before dispatch. Fallback requires an approved endpoint, model, privacy policy, and verified no-charge eligibility. Keep embeddings versioned independently of chat models. Local Ollama uses an explicitly local endpoint. Coding-assistant subscriptions are independent of application runtime.

## Optional n8n integration

Phase 14 uses the existing AutomateJoy 1.0.67 / n8n 2.43.7 installation after compatibility and licensing checks. Use authenticated, versioned, tenant-scoped APIs for dispatch and callbacks. Keep domain state, identity, authorization, approvals, reports, audit and PostgreSQL in Orqestra. Keep LLM selection, agents, MCP and RAG in the core architecture. Redis supports internal BullMQ transport, and BullMQ owns dispatch retries until receipt. n8n owns bounded external provider attempts after receipt and submits outcomes with the same effect key. Reconcile ambiguous provider results before retry. Core readiness excludes n8n and local operation needs neither n8n nor Docker.

Start with a synthetic notification. Later integrations can deliver canonical reports, synchronize CRM records through validated services or perform third-party actions with exact-payload approval. External workflow exports contain safe templates, with credentials bound separately.

## Technology and configuration

Versions are from the audited local toolchain and lockfile. Installed libraries and declared infrastructure do not imply live operation. Phase numbers refer to [PLANS.md](PLANS.md).

| Technology | Observed state and phase | Purpose, dependencies and configuration |
|---|---|---|
| Node.js / npm | Node 24.13.1 and npm 11.8.0 verified locally in Phase 0; Node 24 in CI | Runtime and workspace linker. Use the existing lockfile with npm ci. The repository's advertised Node 20 floor is too broad for locked test tooling. |
| TypeScript / ESLint / Prettier | TypeScript 6.0.3 and typescript-eslint 8.72.2 audited | Strict typed workspaces using tsconfig.base.json; retain compatible <6.1 pairing and existing ESLint/Prettier configuration. |
| React / Vite | React 19.3.1 and Vite 8.3.8 installed; Phase 1 shell | React UI and Vite dev/build. Dev proxy targets API port 4000. Production routing needs a separate deployment decision. |
| Tailwind CSS / shadcn-style UI / Lucide | Tailwind 4.3.5, Lucide 1.72.0 and one local button component; Phase 1 | Style semantic tokens, compose accessible primitives and use icons with accessible labels. |
| Zustand / TanStack Query | Zustand 5.1.0 and Query 5.107.1 installed; Phase 1 | Local theme preferences and API query lifecycle. Keep permission checks on the backend. |
| React Hook Form / Zod | Form library planned from Phase 2; Zod 4.6.7 installed in API/shared | Form state and input/output contracts. Reuse Zod schemas across runtime boundaries and keep current OpenAPI initialization order. |
| Express REST / OpenAPI / Swagger | Express 5.3.0 and Swagger middleware installed; Phase 1 | Handler composition and contract docs. Configure allowed origins, port and logging through environment variables. |
| PostgreSQL / Prisma | Native PostgreSQL 17.12 verified; PostgreSQL 17 declared in Compose and CI; Prisma and adapter 7.10.1 installed; Phase 1 | Relational persistence with transactions and SQL migrations. Configure DATABASE_URL, pg driver adapter and prisma.config.ts. |
| pgvector | The extension bootstrap is preserved for future provisioning. Planned app use Phase 10. | Vector indexing and search in PostgreSQL. Verify extension availability, dimension and operator/index compatibility. |
| Redis / BullMQ | Redis 7 declared; ioredis 6.0.0 installed; BullMQ planned Phase 11 | Shared job transport for durable background execution. Configure REDIS_URL and worker concurrency when enabled. |
| Gemini / Groq / Ollama | Approved options for Phase 5; runtime integration pending | Verified free-tier hosted inference and compatible local models through server-side adapters with capability checks and budgets. |
| Custom TypeScript orchestration / official MCP TypeScript SDK | Planned Phases 7 and 9 | Bounded orchestration and protocol interoperability. Configure tool catalog, session authentication, scope and supported transport. |
| RAG pipeline | Planned Phase 10 | Approved extractor, storage, embeddings and scoped retrieval. Configure allowed file sizes and formats, embedding version and document access. |
| Vitest / Supertest / Playwright | Vitest 5.1.0 and Supertest 7.3.2 installed; Playwright pending | Unit/API suites now, real database smoke in Phase 1, later browser flows with seeded test state. |
| Windows 11 / PowerShell / VS Code / Codex | Local development target | Use PowerShell runbooks and editor tooling; Codex supports development and is independent of the app's LLM provider. |
| Git / GitHub / GitHub Actions | Workflow exists; Git metadata unavailable in audited workspace | Recover intended checkout, use branch review and Node 24 checks in CI. |
| Docker | Optional; CLI and Compose available, Linux engine unavailable in audit | Provision compatible local services when approved. Native PostgreSQL is the Phase 1 default. |
