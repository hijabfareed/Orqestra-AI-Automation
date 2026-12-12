# ORQESTRA AI - Architecture

This file records detailed design proposals. See [ARCHITECTURE.md](../ARCHITECTURE.md) for verified boundaries and configuration status and [PLANS.md](../PLANS.md) for phase numbering.

## 1. Goals and constraints
- Real multi-tenant business platform, not a chatbot demo.
- Showcase: full-stack, LLM engineering, agents, MCP, RAG, workflows.
- Security by backend enforcement; LLM is untrusted for authorization.
- Hosting: Vercel (web), Render (api + worker + Postgres + Redis), GitHub CI.

## 2. System overview

```
 Browser (React SPA, Vercel)
        | HTTPS REST + SSE (agent streaming)
        v
 +----------------------- apps/api (Express) -----------------------+
 | auth/RBAC | org scope | rate limit | validation | audit | OpenAPI |
 |  routes -> controllers -> services -> repositories (Prisma)       |
 +--------+----------------------+------------------+---------------+
          |                      |                  |
          v                      v                  v
   packages/ai-engine     BullMQ queues        PostgreSQL + pgvector
   (orchestrator, agents, (Redis)  <---------> (Prisma)
    LLM providers, RAG,        |
    workflow engine)           v
          |             apps/api worker process
          v             (workflow steps, ingestion, scheduled jobs)
   packages/mcp-server  <---- MCP clients (orchestrator's MCP client,
   (tools/resources/prompts)    Claude Desktop, MCP Inspector)
```

Key decision: **one service layer, three front doors.** REST controllers, agent tools and MCP tools all call the same service functions with an `AuthContext`. Business rules and authorization live once.

## 3. Monorepo structure (npm workspaces)

```
orqestra-ai/
  apps/
    web/                      React + Vite
      src/
        app/                  router, providers, layout shell
        components/ui/        shadcn/ui primitives
        components/           shared composites (DataTable, EmptyState, ...)
        features/             auth, dashboard, assistant, crm, leads, tasks,
                              employees, inventory, operations, communications,
                              agents, workflows, mcp, knowledge, analytics,
                              reports, approvals, admin
        lib/                  api client, query client, utils
        stores/               Zustand (ui, session)
    api/
      src/
        config/               env (Zod-validated), logger
        middleware/           auth, rbac, org-context, rate-limit, error, idempotency
        modules/<module>/     routes, controller, service, repository, schema
        openapi/              spec generation from Zod
        worker.ts             BullMQ workers entrypoint
        server.ts
      tests/
  packages/
    db/                       prisma/schema.prisma, migrations, seed
    shared/                   Zod schemas, enums, permission map, types
    ai-engine/
      src/
        llm/                  LLMProvider interface, gemini, claude, usage metering
        orchestrator/         planner, executor, validator, summarizer
        agents/               crm, tasks, analytics, (inventory, comms, reports, knowledge)
        tools/                tool registry, permission gate, tool-call logger
        rag/                  extract, clean, chunk, embed, retrieve, answer
        workflows/            definition schema, step runners, engine
        safety/               prompt-injection defenses, output validators
        eval/                 evaluation framework
    mcp-server/
      src/                    server, tools/, resources/, prompts/, auth, logging
  docs/
  docker-compose.yml          postgres(pgvector), redis
  .env.example
```

## 4. Frontend responsibilities
- Presentation, forms (React Hook Form + Zod from `shared`), server state (TanStack Query), UI state (Zustand: theme, sidebar, session).
- Never holds secrets or enforces security; hides UI by permission only as UX, the API remains authoritative.
- Design tokens as CSS variables (dark default, light optional): deep navy surfaces, violet/blue accents. shadcn/ui + Lucide. Sidebar exactly as specified (Overview, Business Operations, AI Intelligence, Reports & Monitoring, Administration).
- Every page: loading skeleton, empty state, error state. No decorative controls.
- AI Assistant: SSE stream rendering chat, tool-execution timeline, agent activity, approval cards, structured result tables, RAG source citations.

## 5. Backend responsibilities
- AuthN: email+password (argon2id), short-lived JWT access token (15 min) in memory + rotating refresh token in httpOnly Secure SameSite cookie, hashed in DB; refresh reuse detection.
- AuthZ: role -> permission map (`resource:action`), checked in middleware and again inside services for agent/MCP paths.
- Tenancy: `organizationId` from the token, injected into `AuthContext`; Prisma client extension auto-scopes tenant models; Postgres Row-Level Security as defense in depth (Phase 2 decision, see risks).
- Validation (Zod), central errors, structured logs (pino) with request ids, audit log writes, rate limits (per IP and per user; stricter for AI endpoints), idempotency keys on critical POSTs, request timeouts.
- OpenAPI generated from Zod schemas; Swagger UI at `/api/docs`.

## 6. Technology decisions (explained)
| Choice | Reason |
|---|---|
| npm workspaces (no Turborepo/Nx initially) | Fewer dependencies; add Turborepo later only if builds slow |
| Express 5 + Zod + `zod-openapi`-style generation | Matches your stack; one schema source for validation and docs |
| Prisma + raw SQL for vectors | Prisma lacks native pgvector query support; use `Unsupported("vector")` + `$queryRaw` |
| Custom orchestrator (no LangChain) | Demonstrates understanding; fewer abstractions to fight |
| MCP as real process boundary | Proves protocol competence; also lets external MCP clients use tools |
| BullMQ | Retries, delays, repeatable jobs, concurrency for workflows and ingestion |
| SSE for agent streaming | Simpler than WebSockets for one-way event streams |

Version compatibility will be verified (`npm view`) before each install; versions not guessed here.

## 7. MCP integration
- Separate package `packages/mcp-server` using `@modelcontextprotocol/sdk`. Transports: stdio (dev/Inspector) and Streamable HTTP (orchestrator and remote clients).
- Auth: the MCP server never trusts a client-supplied org. It requires a credential (service token bound to organization + user/role) validated against the DB; the token's `AuthContext` is passed into every tool.
- Each tool: description, Zod input schema -> JSON schema, validation, permission check, service call, structured output (`structuredContent` + text), execution logging (`tool_executions` table), error mapping to MCP `isError`.
- Tools call the shared service layer, never Prisma directly from tool handlers.
- Phase 7 uses an in-process tool registry. Phase 9 adds MCP client integration through the same services. Review whether the orchestrator should use MCP as its default dispatch path at that milestone.
- The [tool catalog](../SPEC.md#10-model-context-protocol) defines the schemas and permission gates. Enable each tool when its backing service passes acceptance.

## 8. RAG pipeline
Upload (PDF/DOCX/TXT, size/type/magic-byte checks) -> store file -> BullMQ ingestion job -> extract (`pdf-parse`/`mammoth`/text) -> clean -> chunk (~800 tokens, 100 overlap, heading-aware) -> embed (approved versioned embedding model, batched when supported) -> insert into `document_chunks` (vector) -> retrieval: embed query, filter by `organizationId` + document ACL, cosine top-k via HNSW index, optional rerank -> answer with citations (doc, chunk, page). Retrieved text is wrapped as untrusted data; the answer must cite chunk ids, and uncited claims are rejected by a validator.
Embedding dimension is fixed per index; changing models requires re-embedding (store `embeddingModel` on chunks).

## 9. Workflow engine
- Definition: JSON (Zod-validated) with trigger, ordered/branching steps. Step types: `condition`, `action`, `ai`, `approval`, `delay`, `notify`.
- Triggers: domain events (`lead.created`, `inquiry.received`), schedules (BullMQ repeatables), manual.
- Execution: `workflow_runs` + `workflow_step_runs`; each step is a job; state persisted so approvals/delays pause and resume. Retries with exponential backoff; failures land in a dead-letter view; error monitoring on Workflow History.
- The four required workflows ship as seeded templates.

Phase 14 adds an optional external connector through the [n8n integration boundary](../ARCHITECTURE.md#optional-n8n-integration). The durable core workflow remains authoritative for dispatch, state and authorization.

## 10. Human-in-the-loop approvals
Policy table per organization: `(actionType, requiresApproval, approverRole)`. When an agent/workflow/user hits a gated action, the service creates an `approval_request` with the exact payload hash and returns `PENDING_APPROVAL`. An approver with permission approves or rejects in UI; the executor runs the stored payload only if the hash is unchanged. Default gated: send customer email, delete records, change sensitive customer fields, modify permissions.

## 11. Security requirements and design
| Requirement | Design |
|---|---|
| Authentication | argon2id, JWT + rotating refresh, lockout/backoff on failures |
| RBAC | Roles: Owner, Admin, Manager, Employee, Viewer; permission map in `shared` |
| Org isolation | Scoped repositories + Prisma extension + RLS; tests that attempt cross-tenant access for every module |
| API keys | Server env only; org-level provider keys (future) encrypted AES-256-GCM with KMS-style master key |
| Prompt injection | Untrusted-content delimiting, no instructions from data, tool allowlist per agent, argument validation, no tool may bypass service auth, output schema validation, approval for sensitive actions, injection test corpus in eval suite |
| Rate limiting | `express-rate-limit` with Redis store; separate AI budgets |
| Audit logging | Append-only `audit_logs` for auth, mutations, approvals, agent/tool actions |
| Timeouts | Per-request, per-LLM-call, per-tool, per-agent-run (max steps, max tokens, max wall time) |
| Idempotency | `Idempotency-Key` header stored with response hash for critical POSTs and approval execution |
| Misc | helmet, strict CORS, upload scanning limits, secrets never logged, dependency audit in CI |

## 12. External credentials required
| Credential | Needed for | When |
|---|---|---|
| `GEMINI_API_KEY` (Google AI Studio) | LLM chat/tool-calling, embeddings | Phase 5 (required for live Gemini use) |
| Groq API credentials | Optional free-tier hosted inference | Phase 5 after eligibility and privacy verification |
| Local Ollama endpoint | Optional local model inference | Phase 5 subject to hardware and model checks |
| `DATABASE_URL` | Native, containerized or hosted PostgreSQL | Phase 1 |
| `REDIS_URL` | Redis | Required only when Redis is enabled in the Phase 1 profile, and planned for the Phase 11 worker. |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Auth (generated locally) | Phase 2 |
| `ENCRYPTION_KEY` (32 bytes) | Encrypting stored secrets | Phase 2 |
| `MCP_SERVICE_TOKEN` | Proposed MCP server authentication | Phase 9, pending credential design |
| SMTP / Resend / SendGrid key | Approved external email delivery | Phase 14, optional; Mailpit can support local development |
| Render + Vercel + GitHub accounts | Potential deployment and CI accounts | Deployment in Phase 16, subject to approval |
Hosted Postgres with pgvector (Render, Neon or Supabase) is needed only for deployment.

## 13. Testing strategy
Vitest for services, orchestrator logic and tool validation (LLM mocked via `FakeLLMProvider` in tests only); Supertest for API incl. tenant-isolation and RBAC matrix; Playwright for login, CRUD, assistant, approvals; a separate opt-in live-LLM eval suite (needs real key) for agent quality.

## 14. Risks and open decisions (need your input)
1. **RLS vs app-level scoping only** - recommend both; RLS adds complexity with Prisma (needs per-request `SET LOCAL`). Decide in Phase 2.
2. **Local Postgres/Redis** - [Windows-native PostgreSQL-first setup](../DATABASE.md#windows-native-development) is the approved Phase 1 profile. Docker remains optional.
3. **Agents via MCP client vs in-process registry** - see section 7.
4. **Hosted free-tier limits** may slow evaluations. Validate eligibility, apply backoff and stop when the approved budget is exhausted.
5. **Scope** - 13 modules plus 17 AI features is very large; roadmap delivers vertical slices and marks later modules as lighter-weight CRUD on shared scaffolding.
