# AGENTS.md - ORQESTRA AI

Orchestrating Intelligence. Automating Business. AI business-operations platform and portfolio project. The owner is learning the technologies: explain important decisions.

## Current state
Phase 1 is complete and owner-approved as of 2026-12-12. Phase 2 implementation is pending owner approval. See `PROGRESS.md` for verified evidence. Read `SPEC.md` and `PLANS.md` before implementation. The specification and each phase require owner approval.
Pinned choices: TypeScript ~6.0 (typescript-eslint supports <6.1), Prisma 7.10.1 (ask before upgrading), Prisma 7 needs the pg driver adapter and `prisma.config.ts`. Shared schemas are created before `extendZodWithOpenApi` runs, so do not call `.openapi()` on them.

## Layout (planned npm-workspaces monorepo)
- `apps/web` - React + Vite frontend
- `apps/api` - Express REST API (planned host for the worker entrypoint)
- `packages/db` - Prisma schema, migrations, client
- `packages/ai-engine` - LLM providers, orchestrator, agents, RAG, workflow engine
- `packages/mcp-server` - custom MCP server (stdio + Streamable HTTP)
- `packages/shared` - Zod schemas, types, constants shared across packages

Dependency direction: `web -> shared`; `api -> ai-engine, db, shared`; `ai-engine -> db, shared`; `mcp-server -> services in api/ai-engine via a service layer, db, shared`. Never import app code from `web` into backend packages or vice versa.

## Rules
1. Work phase by phase; never generate the whole app at once.
2. Read existing files before modifying; preserve working behaviour.
3. TypeScript strict everywhere. Zod validates every API input, tool input and LLM structured output.
4. **Enforce security in backend code.** Every tenant-scoped service call takes a server-derived `AuthContext` (`userId`, `organizationId`, `role`, permissions), and every tenant-owned query filters by `organizationId`. See `SECURITY.md`.
5. The LLM and MCP tools never get raw database access; they call named, validated service functions only.
6. Uploaded documents, emails and customer text are untrusted data. They go in delimited data blocks, never into the system prompt.
7. Use real providers in runtime paths. If an API key is missing, report which provider is unavailable. Keep simulated providers such as `FakeLLMProvider` test-only.
8. Secrets only via environment variables; never in frontend code or git. Keep `.env.example` current.
9. Do not claim an integration works until it has been run. Report test failures honestly.
10. Minimal dependencies; check compatibility before installing; pin versions via lockfile.
11. Sensitive actions go through the approval system; critical writes accept idempotency keys.
12. Ask before major architectural changes.

## Mandatory zero-cost development

Use native Windows, local infrastructure, free and open-source dependencies, free UI and testing tools, and verified free-tier services within their quotas. Install tools only in their approved development phase. Obtain the owner's explicit approval before activating billing, purchasing subscriptions, introducing paid dependencies or services, or taking any action with uncertain financial exposure. Keep local development costs separate from production hosting, provider usage, and commercial licensing decisions. The application must run independently of Codex and Claude subscriptions.

## Per-phase protocol
Read the approved specification and identify requirement IDs. Inspect the implementation, state the plan and exact paths, and obtain approval before coding. Run tests, typecheck and lint, fix failures, verify acceptance criteria and update `PROGRESS.md`. Explain key decisions and propose a commit message. Obtain owner approval before the next phase, committing, pushing, deployment or paid activation. Use PowerShell for local terminal instructions.

Before any database schema mutation, obtain explicit approval for the exact operation and verified database target. Migration authoring with `--create-only` can write to the shadow database. Use the direct CLI procedure in [DATABASE.md](DATABASE.md#migration-runbook), and stop on drift or a reset request.

## Conventions
- Files `kebab-case.ts`; React components `PascalCase.tsx`; DB tables `snake_case` plural via Prisma `@@map`; API routes `/api/v1/<resource>`.
- Errors: throw typed `AppError(code, httpStatus, message)`; central error middleware; no leaked stack traces.
- Layering in api: `routes -> controllers -> services -> repositories(Prisma)`. Services hold business logic and are reused by REST, agents and MCP.
- IDs are UUIDv7/cuid; timestamps `createdAt/updatedAt`; soft delete via `deletedAt` for business records.
- Tests: Vitest (unit/integration), Supertest (API), Playwright (e2e).

## Mandatory code documentation and commenting standards

### Objective and scope

Develop Orqestra AI as a professional, enterprise-oriented portfolio project and a learning resource for full-stack development, PostgreSQL, Prisma ORM, LLMs, MCP, RAG, and agentic AI. Apply these standards in every phase, from Phase 0 through Phase 16. When editing a manually maintained source file, bring its comments up to this standard while preserving functionality outside the approved change. For files outside the current phase, identify documentation gaps and propose an incremental plan.

### What to explain

- Begin every manually maintained source file with a descriptive comment explaining its purpose, responsibilities, and architectural role.
- Place a beginner-friendly comment immediately above each meaningful line or logical block. Cover every import and explain what it provides and why the file needs it. Explain variables, constants, interfaces, types, classes, functions, parameters, and return values.
- Explain conditions, loops, asynchronous operations, validation, exception handling, and business rules. Describe how decisions affect execution or results.
- Document database queries, Prisma models, relationships, constraints, indexes, transactions, and migrations. Explain the integrity guarantees and operational effects.
- Explain React components, props, hooks, state, event handlers, and API integration. Explain Express routes, middleware, controllers, services, authentication, authorization, and the request–response lifecycle.
- Explain LLM integration, prompt construction, context engineering, structured outputs, tool calling, MCP servers, RAG pipelines, agent orchestration, and background processing.
- Explain each security control, why it is necessary, and which risks it addresses.
- In tests, explain fixtures, mocks, scenarios, assertions, expected outcomes, and edge cases. Explain configuration settings wherever the format supports comments.

### Format and quality

| Format | Comment syntax |
|---|---|
| TypeScript and JavaScript | `//` and JSDoc |
| React TSX | `//`, JSDoc, and valid JSX comments such as `{/* ... */}` |
| Prisma schema | `//` and `///` documentation comments |
| SQL | `--` |
| Python, if introduced | `#` and docstrings |
| YAML and environment templates | `#` |
| CSS | `/* ... */` |
| JSON | Keep valid JSON and explain settings in accompanying documentation. |

Use simple, professional English. Explain what the code does and why the implementation works that way. Keep comments above the relevant code, group related lines when one explanation covers them, and avoid repeating the same explanation. Skip comments on closing brackets and obvious punctuation. Update comments whenever behavior changes. Keep passwords, API keys, tokens, and sensitive information out of comments. Leave generated Prisma Client files, third-party dependencies, lock files, and other generated artifacts alone when adding documentation.

### Milestone teaching notes

After each implementation milestone, explain what was implemented and why, which files were created or modified, how the code works and how components communicate, which design patterns and security measures were used, how the implementation was tested, and what the owner should learn from it. Use Windows PowerShell for every terminal example and instruction.

## Commands
`npm run dev | build | test | lint | typecheck | db:up | db:generate | db:seed`
