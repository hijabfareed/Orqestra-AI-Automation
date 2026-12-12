# Orqestra AI delivery plan

**Draft for owner approval.** Requirements and verification are in [SPEC.md](SPEC.md) and observed status is in [PROGRESS.md](PROGRESS.md). Approved scope is delivered one phase at a time. A phase is done when its tests and exit gate pass, evidence is recorded, documentation reflects behavior and the owner reviews the result.

## Phase 0 · Existing codebase audit

- **Objective and deliverables.** Inventory, evidence and risk register.
- **Prerequisites and dependencies.** Workspace and takeover brief.
- **Risks.** Prior reports may overstate readiness.
- **Tests.** Replay local checks and isolated API startup.
- **Acceptance and Definition of Done.** Record results and gaps without modifying runtime.

## Phase 1 · Foundation and database verification

- **Objective and deliverables.** Baseline migration, PostgreSQL-only mode and PowerShell/CI runbook.
- **Prerequisites and dependencies.** Approved specification, intended Git checkout and disposable PostgreSQL.
- **Risks.** Wrong target or accidental Redis/extension dependency.
- **Tests.** Clean install and generation, migrate fresh DB, schema checks, healthy and failed DB checks; verify browser shell.
- **Acceptance and Definition of Done.** Required PostgreSQL probe passes, returns sanitized 503 on outage, recovers, and optional Redis stays disabled.

## Phase 2 · Authentication, organizations and roles

- **Objective and deliverables.** Identity, invitations, membership, settings, permission services and minimum security audit.
- **Prerequisites and dependencies.** Phase 1; approved role, session and tenant policy.
- **Risks.** Privilege escalation and stale grants.
- **Tests.** Session rotation, role matrix, last owner and two-tenant fixtures.
- **Acceptance and Definition of Done.** All identity gates pass and synthetic membership demo works.

## Phase 3 · CRM, leads, tasks and projects

- **Objective and deliverables.** Four working vertical slices, migration and UI.
- **Prerequisites and dependencies.** Phase 2 authorization and tenant repositories.
- **Risks.** Invalid transitions and cross-tenant links.
- **Tests.** CRUD contracts, transition matrix, duplicate writes and browser flow.
- **Acceptance and Definition of Done.** Create customer → lead → assigned task → completion in one tenant.

## Phase 4 · Employees, inventory and operations

- **Objective and deliverables.** Department directory, stock ledger, resources and service requests.
- **Prerequisites and dependencies.** Phase 3 task and project services.
- **Risks.** Inventory race and department leakage.
- **Tests.** Concurrent decrements, transfers and scoped views.
- **Acceptance and Definition of Done.** Ledger reconciles and service lifecycle passes.

## Phase 5 · Provider-independent LLM integration

- **Objective and deliverables.** Gemini, Groq and Ollama adapters with capability checks, model selection, validated structured outputs, usage, timeouts, bounded retries and opt-in no-charge fallback.
- **Prerequisites and dependencies.** Approved Gemini, Groq or Ollama configuration, with eligibility, model licensing, privacy, hardware suitability where applicable, and token caps verified before enablement.
- **Risks.** Quota, disclosure and invalid model output.
- **Tests.** Unit contract, live provider response, metering and timeout cases.
- **Acceptance and Definition of Done.** Live validated output works and tenant budget enforcement passes.

## Phase 6 · AI Assistant

- **Objective and deliverables.** Conversations, history and streamed status.
- **Prerequisites and dependencies.** Phase 5 providers and Phase 2 session security.
- **Risks.** Leaks across conversations and duplicate requests.
- **Tests.** Reload, tenant denied cases, disconnect and reconnect.
- **Acceptance and Definition of Done.** User sees real scoped responses and persisted run history.

## Phase 7 · Agent orchestration

- **Objective and deliverables.** Validated plans, dispatch, status, cancellation and safe receipts.
- **Prerequisites and dependencies.** Phase 6; service allowlist and approved action classification.
- **Risks.** Untrusted instructions and runaway calls.
- **Tests.** Injected prompt, malformed parameters, permission revocation and deadline tests.
- **Acceptance and Definition of Done.** Permitted effects can be verified and sensitive tools stay blocked pending proper approvals.

## Phase 8 · Specialized agents

- **Objective and deliverables.** CRM, Task Management and Analytics agents.
- **Prerequisites and dependencies.** Phase 7 and scoped CRM/task services; narrow deterministic metric slice.
- **Risks.** Overstated execution and incorrect metrics.
- **Tests.** Fixture scenarios and live opt-in runs, with cross-tenant and ambiguity cases.
- **Acceptance and Definition of Done.** All three agents demonstrate verified results and policy denials.

## Phase 9 · MCP integration

- **Objective and deliverables.** TypeScript SDK server, compatible client, stdio, authenticated HTTP and eligible catalog subset.
- **Prerequisites and dependencies.** Phase 7 registry and underlying approved services.
- **Risks.** Caller impersonation or direct database access.
- **Tests.** Inspector list/call, redacted errors, denied tenant and side effects.
- **Acceptance and Definition of Done.** Discovery and invocation of released tools are demonstrated under scoped credentials.

## Phase 10 · RAG knowledge base

- **Objective and deliverables.** Upload, extraction, ACL-filtered retrieval, citations and document lifecycle.
- **Prerequisites and dependencies.** Phase 5 embeddings and privacy review; pgvector-capable PostgreSQL.
- **Risks.** Injected documents and stale vectors.
- **Tests.** Format fixtures, deletion, re-index, Recall@5 and grounded claims.
- **Acceptance and Definition of Done.** Meet accepted retrieval and citation gates with zero ACL leakage.

## Phase 11 · Redis, BullMQ and workflows

- **Objective and deliverables.** Worker, persisted runs and six templates using narrow report/notification slices.
- **Prerequisites and dependencies.** Phases 4–10 as relevant; provision approved Redis.
- **Risks.** Duplicate jobs and unsafe external sends.
- **Tests.** Retry, interruption, scheduling, crash and idempotency fixtures.
- **Acceptance and Definition of Done.** All templates show durable progress; customer replies are draft-only until approval and delivery are available.

## Phase 12 · Human approvals, notifications and audit logs

- **Objective and deliverables.** Approval UI and executor, inbox and audit review.
- **Prerequisites and dependencies.** Phase 7 action policy and Phase 11 durable execution.
- **Risks.** Payload mutation and multiple approvers racing.
- **Tests.** Expiry, role changes, competing approval and one-time execution tests.
- **Acceptance and Definition of Done.** Exact approved actions execute once and are traceable.

## Phase 13 · Analytics and reporting

- **Objective and deliverables.** Full dashboards, reporting views, reproducible exports and summaries.
- **Prerequisites and dependencies.** Phases 3–4 data and tested metric definitions.
- **Risks.** Inconsistent numbers and unauthorized exports.
- **Tests.** Metric reconciliation and report access fixtures.
- **Acceptance and Definition of Done.** Reports and dashboard totals match deterministic calculations.

## Phase 14 · Optional n8n and advanced external integrations

- **Objective and deliverables.** Later agents, remaining catalog tools, communication and connectors.
- **Prerequisites and dependencies.** Phases 9–13 and approved provider/connector policies. Verify the existing AutomateJoy 1.0.67 / n8n 2.43.7 environment, security and licensing before integration.
- **Risks.** Third-party permissions and uncertain delivery.
- **Tests.** Replay, signature, revocation, approved send and connector failure tests.
- **Acceptance and Definition of Done.** Every released connector and agent passes an authorized end-to-end scenario.

Phase 14 starts with one synthetic notification. Verify the core offline from n8n, then test authenticated delivery and callbacks, tenant scope, approval checks, idempotency, redacted monitoring and secret-free exports before expanding to CRM synchronization or third-party mutations.

## Phase 15 · Security, testing and evaluation

- **Objective and deliverables.** Regression, browser, accessibility, security, performance and live evaluation evidence.
- **Prerequisites and dependencies.** All scoped feature gates passed.
- **Risks.** Unrepresentative fixtures and unmeasured targets.
- **Tests.** Run all approved NFR, QA and adversarial suites.
- **Acceptance and Definition of Done.** All release blockers closed and targets measured against agreed workloads.

## Phase 16 · Deployment and portfolio presentation

- **Objective and deliverables.** Deployment runbook, synthetic demo, release verification and portfolio evidence.
- **Prerequisites and dependencies.** Owner approval, Git history, approved budget, Phase 15 signoff.
- **Risks.** Costs, secrets and recovery failure.
- **Tests.** Migration rehearsal, health probes, restore and demo smoke tests.
- **Acceptance and Definition of Done.** Approved environment is reproducible and portfolio workflows are demonstrable.

## Cross-phase sequencing

Retain Phase 10 for RAG and pgvector, Phase 11 for Redis/BullMQ and durable internal workflows, Phase 12 for approvals, notifications and audit records, and Phase 13 for authoritative reporting. Install tools only in their approved phase. Before any production deployment or commercial distribution proposal, verify terms and cost exposure separately. Use local checks if hosted free quotas are exhausted.

Read-only operations and internal drafts can precede the complete approvals UI. Keep sensitive tools disabled until the exact reviewed payload, current authorization and effect idempotency are enforced. Phase 8 uses a deterministic task analytics slice ahead of Phase 13. Phase 11 uses minimal notification and report services ahead of their complete modules. Phase 11 inquiry processing stops at a draft. External delivery follows Phase 12 approval controls and a verified Phase 14 connector. Expand the Phase 9 MCP catalog only when its backing services are available.

## Phase 1 closeout gate

The owner approved the PostgreSQL-first work. Review the [incident and current evidence](PROGRESS.md) before deciding whether to close Phase 1. The review supports conditionally retaining the applied baseline. A fresh-database replay and hosted CI evidence remain pending. The [migration runbook](DATABASE.md#migration-runbook) requires explicit approval before database schema writes.

## Next proposed milestone

Review the verified Phase 1 evidence and confirm retention of the migration as applied. Record separate approval before replaying the baseline on a fresh disposable database. Use the [PowerShell migration runbook](DATABASE.md#migration-runbook) for preflight and replay. Phase 1 closure requires explicit owner approval.

Proposed milestone commit message after verification and owner approval: `chore(foundation): verify PostgreSQL baseline and readiness`.
