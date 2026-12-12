# Orqestra AI

> **Orchestrating Intelligence. Automating Business.**

**Repository** `Orqestra-AI-Automation`

**Category** Business Operations and Agentic AI Automation Platform

A modular, multi-tenant business operations and Agentic AI automation platform designed to streamline enterprise workflows through LLMs, multi-agent orchestration, MCP, RAG, and n8n, with a focus on scalability, security, and intelligent decision-making.

Orqestra AI is an enterprise-oriented portfolio project with a configurable industry model. General is the approved neutral onboarding choice. Logistics, warehousing and facility management are demonstration domains. n8n is an optional Phase 14 connector.

Initial demonstration domain: **Logistics, Warehousing and Facility Management**.

**Status:** Phase 1 foundation and database verification completed with owner approval on 2026-12-12. Phase 2 implementation awaits separate approval. See [Phase 1 acceptance evidence](PROGRESS.md#official-phase-1-closure--2026-12-12).

## Documentation

| Doc | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Codex development instructions and project conventions |
| [SPEC.md](SPEC.md) | Product requirements and acceptance criteria, draft for review |
| [PLANS.md](PLANS.md) | Proposed Phase 0–16 delivery gates |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Current and proposed architecture and stack status |
| [DATABASE.md](DATABASE.md) | Schema, migration runbook and Windows-native setup |
| [SECURITY.md](SECURITY.md) | Security requirements and verification |
| [PROGRESS.md](PROGRESS.md) | Verified results, missing functionality and blockers |
| [docs/architecture.md](docs/architecture.md) | System architecture, monorepo layout, security, credentials |
| [docs/database-design.md](docs/database-design.md) | PostgreSQL/Prisma/pgvector schema design |
| [docs/agent-architecture.md](docs/agent-architecture.md) | Orchestrator, agents, MCP, RAG, workflows, approvals |

## Planned stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Zustand, TanStack Query, React Hook Form, Zod
- **Backend:** Node.js, Express, TypeScript, Zod, OpenAPI
- **Data:** PostgreSQL + Prisma + pgvector; Redis + BullMQ
- **AI:** Planned Phase 5 adapters for Gemini and Groq free tiers and Ollama with compatible local models.
- **MCP:** official `@modelcontextprotocol/sdk` custom server
- **Testing:** Vitest, Supertest, and planned Playwright browser coverage.
- **External automation:** The existing Windows AutomateJoy 1.0.67 / n8n 2.43.7 installation is the Phase 14 candidate, pending verification.

## Prerequisites (local development)

- Node.js 24 and npm. Node 24.13.1 and npm 11.8.0 were verified during the audit.
- Native PostgreSQL 17.12 or an equivalent PostgreSQL 17 development instance. Set `REDIS_ENABLED=false` for Phase 1. Optional Compose PostgreSQL listens on loopback port 5433.
- Selected AI providers are configured in Phase 5 after eligibility, model and privacy checks. A coding-assistant subscription is independent of the runtime.

## Zero-cost development

Orqestra AI is a public portfolio project with no express repository-level reuse license. Third-party dependencies retain their own licenses and notices. Any future open-source licensing or commercial redistribution requires separate owner approval.

Prefer native Windows, local PostgreSQL, free libraries and tools, and verified free-tier API and GitHub Actions usage. Docker is optional. Use local tests when hosted allowances are exhausted. Production hosting, messaging, inference, and licensing may introduce costs and require separate approval. See [cost management](SPEC.md#21-cost-management).

## Getting started

Current development entry points, after configuring the existing service URLs in the ignored root `.env`:

```powershell
npm ci
if (-not (Test-Path -LiteralPath '.env')) { Copy-Item -LiteralPath '.env.example' -Destination '.env' }
npm run db:generate
npm run dev
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

The API defaults to port 4000 with Swagger at `/api/docs`. Vite defaults to port 5173. See [PROGRESS.md](PROGRESS.md) for audited results and [DATABASE.md](DATABASE.md#windows-native-development) for the retained baseline and mandatory migration approval gate. Additional implementation begins after specification and phase approval.
