# ORQESTRA AI - Development Roadmap

> Historical initialization plan. The proposed Phase 0–16 sequence and acceptance gates are in [PLANS.md](../PLANS.md). The phase numbers below describe the earlier scaffold and sidebar labels.

Each phase: plan -> implement -> test -> verify -> update docs -> your approval before the next. Estimates are rough, for solo part-time work.

## Phase 0 - Initialization (done)
Project documentation includes the README, [Codex development instructions](../AGENTS.md), architecture, database design, agent architecture, and this roadmap.

## Phase 1 - Foundation (about 1 week)
Monorepo scaffold (npm workspaces, TypeScript strict, ESLint, Prettier, Vitest), `docker-compose.yml` (pgvector Postgres, Redis, Mailpit), env validation, Express skeleton (health, logging, error handling, OpenAPI/Swagger), Prisma setup with extensions, Vite + Tailwind + shadcn/ui shell with design tokens, dark/light theme, sidebar layout per spec, GitHub Actions CI.
**Done when:** `npm run dev` starts web + api + db; health endpoint tested; CI green.

## Phase 2 - Auth, organizations, RBAC (about 1-2 weeks)
Register/login/refresh/logout, argon2id, org creation and settings (business type, logistics preset), memberships and roles, permission middleware, org-scoped repository pattern, audit log, rate limiting, Users & Roles UI, Settings UI. Decide RLS.
**Done when:** cross-tenant and RBAC matrix tests pass; seeded demo org.

## Phase 3 - LLM service layer (about 1 week)
`LLMProvider` interface, Gemini provider (chat, structured output, tool calling, streaming, embeddings), optional Claude provider, usage metering, AI Usage page, timeouts/retries. Requires `GEMINI_API_KEY`.
**Done when:** live smoke test and mocked unit tests pass; usage rows recorded.

## Phase 4 - Core business modules + first agents + MCP (about 3 weeks, may split into 4a/4b)
4a: CRM/customers, leads, tasks/projects services + REST + UI (loading/empty/error states) + tests.
4b: tool registry, custom MCP server (CRM, leads, tasks, analytics tools first), orchestrator v1, CRM / Task / Analytics agents, AI Assistant UI with timeline, Agent Executions page, tool-execution logging.
**Done when:** a natural-language request such as "create a follow-up task for each new high-priority lead" runs end-to-end through plan, tools, and summary, verified in the UI and DB; MCP tools usable from MCP Inspector.

## Phase 5 - Approvals and security hardening (about 1 week)
Approval policies/requests/UI, gating in the tool pipeline, idempotency keys, prompt-injection test corpus, execution budgets.

## Phase 6 - RAG knowledge base (about 1-2 weeks)
Upload, extraction, chunking, embeddings, pgvector search, Knowledge Agent, citations UI, per-org/permission isolation tests.

## Phase 7 - Workflow engine (about 2 weeks)
Engine, step runners, BullMQ worker, scheduling, retries, history UI; workflows 1-4 as templates.

## Phase 8 - Remaining modules and agents (about 3 weeks)
Employees, inventory (+ Inventory Agent), operations/service requests, communications (+ Communication Agent, Mailpit/SMTP), analytics dashboards and reports (+ Reporting Agent), notifications, integrations page.

## Phase 9 - AI intelligence layer (about 1 week)
AI Insights / decision support, agent evaluation framework and runs UI, remaining orchestration polish.

## Phase 10 - Quality (about 1 week)
Playwright e2e for critical flows, accessibility pass, performance (indexes, pagination), docs and demo data.

## Phase 11 - Deployment (about 3-4 days)
Vercel (web), Render (api, worker, Postgres with pgvector, Redis), env and secrets, migrations in release step, README demo guide and screenshots.

## First implementation step after approval
Phase 1 only. Before installing, I will check current versions and compatibility (Node 24 on your machine; Express 5, Prisma, Tailwind and shadcn/ui, Vite) with `npm view` and report the exact versions chosen.
