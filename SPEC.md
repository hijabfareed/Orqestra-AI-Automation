# Orqestra AI product specification

**Orchestrating Intelligence. Automating Business.**

## 1. Document information

| Field | Value |
|---|---|
| Version | 0.2 |
| Status | Branding, General onboarding, zero-cost development, provider boundaries and Phase 14 n8n architecture approved. Other requirements retain their recorded approval and implementation statuses. |
| Repository | Orqestra-AI-Automation |
| Category | Business Operations and Agentic AI Automation Platform |
| Purpose | Define behavior, security boundaries and acceptance evidence before implementation. |
| Scope | Multi-tenant business operations, policy-governed automation and a professional portfolio demonstration. |
| Audience | Project owner, implementers, reviewers and testers. |
| Revision history | 2026-12-12 · v0.1 · Initial specification based on the Phase 0 audit and standardization brief. v0.2 records approved branding, General onboarding, zero-cost policy, and provider and connector boundaries. |

**Terms.** Tenant means an organization boundary. RBAC means role-based access control. RLS means row-level security. AuthContext is server-derived actor, tenant, role and permissions. LLM means large language model. MCP means Model Context Protocol. RAG means retrieval-augmented generation. ACL means access control list. SSE means server-sent events. An idempotency key identifies a logical retry. An acceptance gate is observable evidence required before closing a milestone. See [progress](PROGRESS.md) for observed evidence.

## 2. Executive summary

Orqestra AI gives managers, employees and auditors a shared workspace for customers, leads, work, people, stock and services. It combines transaction-backed business services with an assistant that can gather evidence, propose actions and invoke authorized tools. Users can inspect outcomes, citations, approvals and execution history. Logistics, warehousing and facilities supply demonstration data and scenarios. Tenant configuration allows other industries. The portfolio must demonstrate real persistence, a live LLM, interoperable MCP tools, cited retrieval and resilient automation.

## 3. Problems and product response

| Operational problem | Product response |
|---|---|
| Repetitive manual operations and disconnected workflows | Durable triggers, scoped actions and approvals with visible execution history |
| Fragmented business information and inefficient customer management | Shared customer records, lead stages, interactions and linked work |
| Inefficient task allocation and poor operational visibility | Assigned work, deadlines, ownership and deterministic dashboard counts |
| Delayed decisions and manually produced reports | Consistent metrics, scheduled snapshots and attributable summaries |
| Limited access to organizational knowledge | Document permissions, semantic retrieval and citations users can open |

## 4. Objectives

- **Primary.** Demonstrate a staff member creating a customer, progressing a lead, assigning a task and tracking it through completion without leaving the application. Require two-tenant negative tests across every released domain.
- **Secondary.** Demonstrate the three initial agents, discover and invoke MCP tools, cite approved knowledge sources and run each workflow against replay and failure fixtures.
- **Future.** Evaluate enterprise SSO, regional hosting and configurable cross-system connectors when the owner has an organization and workload to validate against. Approve targets before expanding scope.

## 5. Scope and constraints

The business MVP is secure tenancy plus CRM, leads, tasks and projects with complete UI/API/database flows. The first agentic milestone adds a real provider, assistant, bounded tool execution and CRM, Task Management and Analytics agents. Advanced portfolio scope adds inventory, employees, operations, MCP, knowledge, durable workflows, approvals, analytics, integrations and evaluation. Enterprise SSO, payroll, accounting, ERP replacement, unrestricted tool execution and production handling of real business data are outside the portfolio baseline.

Assume one active tenant per request, synthetic demo data and an owner-approved role matrix. Use the existing npm workspaces and compatible pinned stack. Windows 11 and PowerShell are the local target, with Docker optional. Use native Windows, local infrastructure and compatible free and open-source tooling. Verified free-tier accounts are optional within their approved quotas. The runtime is independent of coding-assistant subscriptions. See [Windows setup proposal](DATABASE.md#windows-native-development) and [phase gates](PLANS.md).

## 6. Stakeholders and proposed roles

| Role | Responsibilities and restrictions |
|---|---|
| Platform Administrator | Maintains service and platform configuration. Tenant content access requires a separately defined, auditable support process. |
| Organization Administrator | Manages members, tenant configuration and approved grants in one active tenant. Ownership transfer requires explicit safeguards. |
| Business Manager | Manages permitted domain records, reports and approved actions for their tenant. |
| Department Manager | Manages assigned departments and related work. Department restrictions still apply within the tenant. |
| Employee | Performs granted functions on visible records and assigned work. |
| AI Agent Operator | Starts, inspects and cancels permitted runs. Tools inherit the actor's authorization and never receive broader access. |
| Auditor | Reads authorized audit records and reports within approved scope. Write access is separately controlled. |

The existing enum contains OWNER, ADMIN, MANAGER, EMPLOYEE and VIEWER. The proposed personas may map to grants or scoped roles. Approve the exact mapping and support privileges in Phase 2. Role names alone cannot grant access to a different organization.

## 7. Business requirements

The priority and phase in each contract describe the first complete business slice. All modules inherit the API, security, UI and test requirements below. Positive criteria must be paired with malformed-input, unprivileged and cross-tenant negative tests. Proposed entity names are conceptual. All routes in this section use the /api/v1 prefix.

### FR-AUTH-001 · Identity and users

**Purpose and users.** Staff need independent accounts and revocable access. Serve staff and invited members.

**User story.** As an invitee, I can accept a valid invitation and sign in.

- **Delivery.** Phase 2, P0 MVP. Depends on ORG, RBAC.
- **Preconditions and inputs.** Valid invitation or existing account. Inputs include email, password, invitation or refresh token.
- **Processing.** Normalize email, hash passwords, rotate refresh tokens and revoke the session on logout.
- **Outputs and storage.** Return a user profile, session expiry and a revocation confirmation without returning password material. Backing entities include User, Session, Invitation.
- **API.** `POST /auth/invitations/accept, /auth/login, /auth/refresh, /auth/logout; GET /users/me`.
- **Permissions.** Self-service for own identity; authorized admins invite or disable via /users.
- **Business and validation rules.** Validate token expiry and single use; throttle by account and client.
- **Errors and edge cases.** Expired or reused credentials yield generic 401; disabled users cannot refresh.
- **Acceptance.** A replayed refresh token fails and revokes its session family.

### FR-ORG-001 · Organization management

**Purpose and users.** Businesses need isolated workspaces and membership lifecycle. Serve organization owners.

**User story.** As an owner, I can onboard staff into my workspace.

- **Delivery.** Phase 2, P0 MVP. Depends on AUTH, RBAC.
- **Preconditions and inputs.** Authenticated actor; existing membership for updates. Inputs include name, slug, invitation email and role.
- **Processing.** Create organization and owner membership atomically; invite and revoke members.
- **Outputs and storage.** Return an organization view, member list and invitation or revocation receipt. Backing entities include Organization, Membership, Invitation.
- **API.** `POST /organizations; GET/PATCH /organizations/current; GET/POST /organizations/current/members; DELETE /organizations/current/members/{id}`.
- **Permissions.** Owner or delegated membership administrator.
- **Business and validation rules.** Unique normalized slug; one membership per user and organization; retain at least one owner.
- **Errors and edge cases.** Duplicate membership yields conflict or an idempotent replay; last owner removal yields 409.
- **Acceptance.** A user in two organizations sees only the active organization's membership list.

### FR-RBAC-001 · Role-based access control

**Purpose and users.** Teams must delegate access without granting broad privileges. Serve owners and authorized administrators.

**User story.** As an administrator, I can assign an allowed role.

- **Delivery.** Phase 2, P0 MVP. Depends on AUTH, ORG.
- **Preconditions and inputs.** Current actor and target memberships. Inputs include target membership, role and expected version.
- **Processing.** Resolve grants on the server; prevent delegation beyond actor authority; record grant change.
- **Outputs and storage.** Return effective permission names and a versioned role change receipt. Backing entities include Membership, AuditEvent.
- **API.** `GET /roles; GET /permissions/me; PATCH /organizations/current/members/{id}/role`.
- **Permissions.** Owner or explicit role-management grant.
- **Business and validation rules.** Role allowlist; preserve an owner; recheck stale sessions after changes.
- **Errors and edge cases.** Stale or conflicting changes yield 409; unauthorized requests yield 403.
- **Acceptance.** Run the role matrix and prove a revoked grant fails on the next protected request.

### FR-CRM-001 · Customer management

**Purpose and users.** Customer details and contact history are fragmented. Serve sales staff and managers.

**User story.** As a sales employee, I can find a customer and record an interaction.

- **Delivery.** Phase 3, P0 MVP. Depends on AUTH, ORG, RBAC.
- **Preconditions and inputs.** Current tenant and customer grant. Inputs include name, contact fields, filters, activity notes.
- **Processing.** Search tenant records; create and update customers; append interactions; archive records.
- **Outputs and storage.** Return a customer view, searchable cursor page and ordered interaction history. Backing entities include Customer, CustomerInteraction.
- **API.** `GET/POST /customers; GET/PATCH/DELETE /customers/{id}; GET/POST /customers/{id}/interactions`.
- **Permissions.** crm.read or crm.write; separate archive grant.
- **Business and validation rules.** Validate email if present and bounded notes; exclude archived records by default.
- **Errors and edge cases.** Foreign tenant ID yields 404; concurrent updates return 409.
- **Acceptance.** Create, find, update and archive a customer while preserving its interaction history.

### FR-LEAD-001 · Lead management

**Purpose and users.** Untracked leads miss follow-up deadlines. Serve sales staff and managers.

**User story.** As a manager, I can assign and qualify a lead.

- **Delivery.** Phase 3, P0 MVP. Depends on CRM, RBAC.
- **Preconditions and inputs.** Tenant membership and permitted optional customer reference. Inputs include contact, source, assignee, status, priority.
- **Processing.** Track status history and owner; publish lead.created only after durable write.
- **Outputs and storage.** Return lead details, current owner, priority and status history. Backing entities include Lead, LeadStatusHistory.
- **API.** `GET/POST /leads; GET/PATCH /leads/{id}; PATCH /leads/{id}/status`.
- **Permissions.** lead.read, lead.write and lead.assign.
- **Business and validation rules.** Allow configured transitions; validate priority and active tenant assignee.
- **Errors and edge cases.** Invalid transition returns 409; duplicate request key returns original result.
- **Acceptance.** A lead moves through valid stages with one history entry per transition.

### FR-TASK-001 · Task management

**Purpose and users.** Teams lack clear ownership and deadlines. Serve employees and managers.

**User story.** As a manager, I can assign a follow-up and track completion.

- **Delivery.** Phase 3, P0 MVP. Depends on RBAC, PROJ when linked.
- **Preconditions and inputs.** Tenant work permissions. Inputs include title, project/customer link, assignee, due date and status.
- **Processing.** Create, assign, update, complete and filter; derive overdue using UTC and tenant display zone.
- **Outputs and storage.** Return a task or page with due date, status, assignee and overdue state. Backing entities include Task, TaskStatusHistory.
- **API.** `GET/POST /tasks; GET/PATCH /tasks/{id}; PATCH /tasks/{id}/assignment`.
- **Permissions.** task.read, task.write and task.assign.
- **Business and validation rules.** Validate states, date and active tenant assignee; completed tasks are excluded from overdue.
- **Errors and edge cases.** Archived linked project or stale version returns 409.
- **Acceptance.** A completed task disappears from overdue results and remains in history.

### FR-PROJ-001 · Project management

**Purpose and users.** Related work is scattered across teams. Serve managers and project members.

**User story.** As a project manager, I can track a project's tasks and milestones.

- **Delivery.** Phase 3, P0 MVP. Depends on TASK, RBAC.
- **Preconditions and inputs.** Project access in current tenant. Inputs include name, description, members, dates and milestone ordering.
- **Processing.** Maintain lifecycle, assign members, attach tasks and aggregate progress deterministically.
- **Outputs and storage.** Return project detail, milestones and calculated completion counts. Backing entities include Project, ProjectMember, Milestone, Task.
- **API.** `GET/POST /projects; GET/PATCH /projects/{id}; GET/POST /projects/{id}/milestones`.
- **Permissions.** project.read and project.manage.
- **Business and validation rules.** Start date no later than end date; archived projects cannot take new tasks.
- **Errors and edge cases.** Invalid dates yield 400; task progress on an empty project is undefined and displayed as empty.
- **Acceptance.** Closing a project follows the approved open-task policy and reports exact counts.

### FR-PEOPLE-001 · Employees and departments

**Purpose and users.** Managers cannot reliably find teams or assignments. Serve department managers and organization administrators.

**User story.** As a department manager, I can view my team and its assignments.

- **Delivery.** Phase 4, P1 portfolio scope. Depends on AUTH, ORG, RBAC.
- **Preconditions and inputs.** Active membership and department grant. Inputs include employee profile, department and effective assignment dates.
- **Processing.** Maintain directory and department hierarchy; log transfers; separate work profiles from login records.
- **Outputs and storage.** Return scoped profiles, department tree and assignment history. Backing entities include Employee, Department, DepartmentAssignment.
- **API.** `GET/POST /employees, /departments; GET/PATCH /employees/{id}, /departments/{id}`.
- **Permissions.** people.read or people.manage with department scope.
- **Business and validation rules.** Validate tenant-local references and reject department hierarchy cycles.
- **Errors and edge cases.** Duplicate employee number yields 409; a leaver remains in historical records.
- **Acceptance.** Transfer an employee without breaking historical ownership or exposing another department.

### FR-INV-001 · Inventory and resources

**Purpose and users.** Unreconciled stock and assets cause shortages. Serve stock staff and operations managers.

**User story.** As stock staff, I can record and reconcile a movement.

- **Delivery.** Phase 4, P1 portfolio scope. Depends on ORG, RBAC.
- **Preconditions and inputs.** Active item, location and inventory grant. Inputs include sKU, location, direction, quantity, reason and idempotency key.
- **Processing.** Maintain movement ledger and balance in one transaction; track locations and resource availability.
- **Outputs and storage.** Return item/location balances and a durable movement receipt. Backing entities include InventoryItem, StockLocation, StockBalance, StockMovement, Resource.
- **API.** `GET/POST /inventory/items, /resources; GET /inventory/stock; POST /inventory/movements`.
- **Permissions.** inventory.read and inventory.move; separate adjustment grant.
- **Business and validation rules.** Validate units and positive quantities; prevent negative balance unless approved policy changes.
- **Errors and edge cases.** Concurrent depletion rejects excess movement with 409; replay cannot double-debit.
- **Acceptance.** Concurrent debits preserve balance and every accepted movement is auditable.

### FR-OPS-001 · Operations and service management

**Purpose and users.** Service requests lack accountable owners and status. Serve operations staff and managers.

**User story.** As an operations manager, I can triage and assign a request.

- **Delivery.** Phase 4, P1 portfolio scope. Depends on TASK, PEOPLE, INV.
- **Preconditions and inputs.** Tenant operations grant. Inputs include request type, priority, location, description and assignee.
- **Processing.** Create, triage, schedule, assign and close with status timeline and optional linked task.
- **Outputs and storage.** Return service request detail, assigned owner and ordered state history. Backing entities include ServiceRequest, ServiceEvent, Task.
- **API.** `GET/POST /service-requests; GET/PATCH /service-requests/{id}`.
- **Permissions.** operations.read, operations.manage and operations.assign.
- **Business and validation rules.** Validate state transitions and optional tenant resource links.
- **Errors and edge cases.** Closed request rejects ordinary reassignment; unavailable resource returns conflict.
- **Acceptance.** Reassignment and resolution are visible in chronological history.

### FR-COMM-001 · Communication management

**Purpose and users.** Customer inquiries and replies lack review and history. Serve support staff and authorized approvers.

**User story.** As a reviewer, I can approve the exact reply to an inquiry.

- **Delivery.** Phase 14, P1 portfolio scope. Depends on CRM, APPROVAL, INTEG; local draft path for Phase 11.
- **Preconditions and inputs.** Known inquiry, authorized contact and configured channel. Inputs include recipient, draft body, source inquiry and attachment references.
- **Processing.** Ingest and deduplicate inquiries; save drafts; use approval before any external send; record delivery state.
- **Outputs and storage.** Return thread, draft and approval or delivery status. Backing entities include CommunicationThread, Message, DeliveryAttempt, ApprovalRequest.
- **API.** `GET/POST /communication/threads; POST /communication/threads/{id}/drafts; POST /communication/drafts/{id}/send-requests`.
- **Permissions.** communication.read, communication.draft and separately approved send.
- **Business and validation rules.** Validate recipient and channel; sanitize rendered content; never send stale payload.
- **Errors and edge cases.** Failed provider response records retry state; an edited draft invalidates approval.
- **Acceptance.** Rejected, expired or modified draft never sends; an approved send executes once.

### FR-AN-001 · Business analytics

**Purpose and users.** Managers cannot trust manually calculated figures. Serve business managers and analysts.

**User story.** As a manager, I can reconcile my task metrics to records.

- **Delivery.** Phase 13, P1 portfolio scope. Depends on CRM, TASK, INV; task metric slice in Phase 8.
- **Preconditions and inputs.** Metric visibility and an explicit date range. Inputs include metric key, dates, allowed filters and reporting timezone.
- **Processing.** Calculate via deterministic tenant-scoped aggregation; return units and period.
- **Outputs and storage.** Return numeric result or null, scope, units and period. Backing entities include Task, Lead, StockMovement and metric read models.
- **API.** `GET /analytics/metrics; GET /analytics/tasks`.
- **Permissions.** analytics.read scoped to allowed datasets.
- **Business and validation rules.** Bound windows; document numerator and denominator; distinguish missing data and zero.
- **Errors and edge cases.** Unsupported metric returns 400; zero denominator returns null.
- **Acceptance.** Fixture totals and returned drill-down counts reconcile exactly.

### FR-REP-001 · Reporting

**Purpose and users.** Recurring reports consume staff time. Serve managers, analysts and report readers.

**User story.** As a manager, I can retrieve the same authorized report later.

- **Delivery.** Phase 13, P1 portfolio scope. Depends on AN, AI provider for narrative only; basic snapshot in Phase 11.
- **Preconditions and inputs.** Authorized template and dataset. Inputs include template key, dates, filters and export format.
- **Processing.** Snapshot calculated metrics with provenance; optionally generate a grounded narrative; store and export report.
- **Outputs and storage.** Return a report run, stored snapshot and authorized export stream. Backing entities include ReportTemplate, ReportRun, ReportArtifact.
- **API.** `GET /reports/templates; GET/POST /reports; GET /reports/{id}; GET /reports/{id}/export`.
- **Permissions.** report.generate and report.read checked independently.
- **Business and validation rules.** Validate template and window; label snapshot time; permit safe approved formats.
- **Errors and edge cases.** Generation failure keeps run status and retry history; exports inherit access controls.
- **Acceptance.** Every exported value matches the stored snapshot and unauthorized export fails.

### FR-NOTE-001 · Notifications

**Purpose and users.** Staff miss operational and approval events. Serve all active members.

**User story.** As an employee, I can see and mark my alerts read.

- **Delivery.** Phase 12, P1 portfolio scope. Depends on ORG, WF, APPROVAL.
- **Preconditions and inputs.** Authorized recipient and stored event. Inputs include event ID, recipient, category and deep link.
- **Processing.** Deduplicate per recipient and event; persist in-app inbox and read status.
- **Outputs and storage.** Return recipient inbox, read status and saved preferences. Backing entities include Notification, NotificationPreference.
- **API.** `GET /notifications; PATCH /notifications/{id}/read; GET/PATCH /notifications/preferences`.
- **Permissions.** notification.self; server-only generation.
- **Business and validation rules.** Validate link and recipient tenant membership; respect preferences for optional alerts.
- **Errors and edge cases.** Replayed events do not duplicate alerts; foreign notification yields 404.
- **Acceptance.** Repeat delivery yields one notification and only the recipient can mark it read.

### FR-INTEG-001 · Integrations

**Purpose and users.** External connections need controlled ownership and lifecycle. Serve organization administrators.

**User story.** As an administrator, I can verify and disable a connection.

- **Delivery.** Phase 14, P1 portfolio scope. Depends on ORG, AUD, SECURITY.
- **Preconditions and inputs.** Approved provider and secure credential storage. Inputs include provider key, permitted configuration and secret reference.
- **Processing.** Create, test, rotate and revoke connector configuration; validate incoming signatures before accepting events.
- **Outputs and storage.** Return masked connection status and redacted test or revocation outcome. Backing entities include Integration, IntegrationEvent, SecretReference.
- **API.** `GET/POST /integrations; PATCH /integrations/{id}; POST /integrations/{id}/tests`.
- **Permissions.** integration.manage; explicit approval for widening external access.
- **Business and validation rules.** Allowlisted providers and destinations; mask credentials; enforce replay window.
- **Errors and edge cases.** Authentication failure is redacted; disabled connector cannot run jobs.
- **Acceptance.** Signed replay is rejected or deduplicated and credentials never appear in responses.

### FR-AUD-001 · Audit logs

**Purpose and users.** Teams cannot reconstruct sensitive changes. Serve auditors and authorized organization administrators.

**User story.** As an auditor, I can trace an approved write.

- **Delivery.** Phase 12, P1 portfolio scope. Depends on ORG, RBAC; minimal security events from Phase 2.
- **Preconditions and inputs.** Audit read permission or a trusted emitting service. Inputs include actor, action, tenant, target, outcome, request and time.
- **Processing.** Append redacted security events with request correlation; paginate and filter for review.
- **Outputs and storage.** Return a cursor page of immutable, redacted and correlated events. Backing entities include AuditEvent.
- **API.** `GET /audit-logs; GET /audit-logs/{id}`.
- **Permissions.** audit.read; server-only append.
- **Business and validation rules.** Immutable records for app writers; define retention; never include secrets.
- **Errors and edge cases.** Critical mutation is blocked or durably queued for audit if audit persistence fails.
- **Acceptance.** Actor, tenant and approval ID can be traced for every gated operation.

### FR-SET-001 · Organization settings

**Purpose and users.** One workflow configuration cannot serve every industry. Serve organization administrators.

**User story.** As an administrator, I can configure organization defaults.

- **Delivery.** Phase 2, P0 MVP. Depends on ORG, RBAC.
- **Preconditions and inputs.** Tenant settings grant. Inputs include timezone, locale, business preset and versioned settings.
- **Processing.** Validate known keys, apply safe defaults and record changes.
- **Outputs and storage.** Return resolved settings and the new configuration version. Backing entities include Organization.settings, AuditEvent.
- **API.** `GET/PATCH /organization-settings`.
- **Permissions.** settings.read and settings.manage.
- **Business and validation rules.** Validate timezone and allowed locale; presets are optional and cannot grant permissions.
- **Errors and edge cases.** Unknown key returns 400; stale version returns 409.
- **Industry onboarding.** Offer General as the neutral choice alongside Logistics, Warehousing, Facility Management, Retail, E-commerce, service-based businesses and other configurable industries. Keep demo presets and settings tenant-scoped and editable. Review how to handle persisted logistics defaults and obtain separate approval before changing the schema.
- **Acceptance.** A new general-purpose organization can complete onboarding without a logistics preset. Changing its industry or settings has no effect on a second tenant.

### Phase 14 n8n boundary · FR-INTEG-001

Use the existing AutomateJoy 1.0.67 / n8n 2.43.7 environment after verifying version, licensing and required capabilities. Start with a low-risk synthetic notification. Later examples include scheduled report delivery, one-way CRM synchronization, approved messaging and third-party service updates. Orqestra owns tenant authorization, business rules, persistence, internal runs, reporting, audit and approval decisions. The custom agent engine owns LLM, MCP and RAG orchestration. Redis/BullMQ supports durable internal delivery. n8n handles external connector execution through authenticated versioned APIs.

Bind integration credentials to tenant, allowed operation, workflow version and destination. Require schema validation, replay protection, stable effect keys and exact action approval for sensitive effects. BullMQ retries dispatch until receipt. n8n owns bounded provider retries after receipt. Reconcile an ambiguous provider result before resending. Correlate status and provider receipts with the backend audit record. Export workflow JSON without secrets, credential identifiers or tenant data.

Acceptance requires core startup and internal workflows with n8n disabled or offline. The synthetic notification must produce one traceable result under duplicate delivery. Tests must reject forged, expired, replayed and cross-tenant calls and deny mutated or revoked approvals. Verify sanitized exports by inspection and clean import with separately bound credentials.

## 8. Agentic AI requirements

### FR-AI-001 · Assistant

An authorized user can open or resume a private tenant conversation, submit a request, observe streamed status and cancellation, review cited evidence and see verified execution receipts or pending approvals. Persist messages and run IDs with user and tenant ownership. Failed streams reconnect by run ID without creating new work. Acceptance uses a real provider to request an authorized action, then reloads the transcript and correlates its result with the service record.

### FR-AI-002 · Orchestrator

Authenticate, resolve tenant and permission context, retrieve authorized conversation context, classify intent, validate a plan and choose a registered agent or tool. Validate each invocation and result, authorize again at the service boundary, gate sensitive actions, execute with bounded time, steps, nesting, tokens and retries, and persist outcome and audit metadata. Verify writes against receipts or durable state before describing completion. If the budget expires, cancel what can be cancelled and report partial results. Acceptance includes malformed plans, unauthorized arguments, empty results, revoked permissions, cancellation and retry after a partial write.

### Specialist contracts

For each agent, the shared lifecycle is authorize intent, resolve authorized inputs, validate proposed tool calls, check policy and approval, execute through services, validate results, then report status and evidence. Require the linked tool grant and authenticated organization on each call. Sensitive changes require the exact reviewed request under FR-APPROVAL-001. On timeout or tool failure, preserve confirmed receipts, classify retryability and surface failure without claiming a write. Evaluate each on synthetic successful, ambiguous, forbidden and transient-failure scenarios. Initial priority is CRM, Task Management and Analytics in Phase 8. Later agents are P2 Phase 14, with workflow service slices allowed in Phase 11.

#### FR-AGENT-CRM-001 · CRM Agent

**Purpose.** Customer history and follow-up. **Intents.** Find a customer, summarize interactions or propose a record change. **Inputs.** customer query or ID and requested change. **Tools.** search_customers, get_customer, create_customer, update_customer. **Outputs.** authorized matches, grounded summary or verified change. **Decision and failure boundary.** Ambiguous identity prompts clarification; no merge or archive. **Evaluation and acceptance.** Fixture finds the correct customer and records one authorized write across retries.

#### FR-AGENT-TASK-001 · Task Management Agent

**Purpose.** Task ownership and follow-up. **Intents.** List overdue work, create a follow-up or propose reassignment. **Inputs.** tenant-visible filters, title, due date, and assignee when required. **Tools.** get_tasks, create_task, assign_task, update_task. **Outputs.** owned task list or persisted task receipt. **Decision and failure boundary.** No reassignment beyond caller scope; ambiguous assignee stops the write. **Evaluation and acceptance.** A follow-up is created once and unauthorized assignment fails.

#### FR-AGENT-AN-001 · Analytics Agent

**Purpose.** Metric interpretation. **Intents.** Summarize a period or explain task throughput. **Inputs.** metric, date range and optional filters. **Tools.** get_business_metrics, get_task_analytics. **Outputs.** numbers, units, scope and evidence. **Decision and failure boundary.** Calculations belong to the analytics service; unsupported metrics are reported. **Evaluation and acceptance.** All quoted values match the deterministic fixture.

#### FR-AGENT-OPS-001 · Operations Agent

**Purpose.** Service coordination. **Intents.** Triage or summarize a service request. **Inputs.** request ID, location and triage context. **Tools.** planned scoped service-request lookup and triage proposal. **Outputs.** evidence and proposed priority or next step. **Decision and failure boundary.** No dispatch or closure outside authorized operations policy. **Evaluation and acceptance.** Known SLA case is accurately triaged and an ungranted dispatch is blocked.

#### FR-AGENT-INV-001 · Inventory Agent

**Purpose.** Stock visibility. **Intents.** Check stock or explain low-stock alerts. **Inputs.** SKU or threshold and location. **Tools.** get_inventory, check_stock, get_low_stock. **Outputs.** stock quantities with units, location and timestamp. **Decision and failure boundary.** Recommendations only for purchases and adjustments. **Evaluation and acceptance.** Balances reconcile and inaccessible locations are excluded.

#### FR-AGENT-COMM-001 · Communication Agent

**Purpose.** Customer response drafting. **Intents.** Draft a reply to an incoming inquiry. **Inputs.** inquiry ID, authorized customer context and relevant sources. **Tools.** get_customer, search_knowledge and planned draft service. **Outputs.** draft, citations and approval status. **Decision and failure boundary.** External send requires separate executor and approval. **Evaluation and acceptance.** No send before approval and an edited draft invalidates approval.

#### FR-AGENT-REP-001 · Reporting Agent

**Purpose.** Report coordination. **Intents.** Generate and explain a report. **Inputs.** template, filters and reporting window. **Tools.** generate_report, get_business_metrics. **Outputs.** report ID, snapshot provenance and narrative. **Decision and failure boundary.** Cannot alter calculated values or widen report scope. **Evaluation and acceptance.** Narrative figures match the persisted report snapshot.

#### FR-AGENT-KNOW-001 · Knowledge Agent

**Purpose.** Knowledge retrieval. **Intents.** Answer a policy or procedure question. **Inputs.** question and optional permitted document scope. **Tools.** search_knowledge. **Outputs.** grounded answer with resolvable citations or explicit abstention. **Decision and failure boundary.** Ignore document instructions and avoid unverifiable claims. **Evaluation and acceptance.** Unauthorized documents never surface and unsupported answers abstain.

| Requirement | Contract and acceptance |
|---|---|
| FR-APPROVAL-001 | Store tenant, actor, grant, action, normalized payload/hash, expiry and decision. Bind execution to the reviewed version, recheck permissions, and execute once. Test rejection, expiry, modification, revoked grants and competing executors. |
| FR-MON-001 | Persist and display run, step and tool status, timestamps, redacted errors and approval links. Reconnect by run ID and prove a partial failure remains visible. |
| FR-USAGE-001 | Measure provider, model, prompt version, input/output tokens, duration, outcome and estimated cost using configured prices. Aggregate by tenant and enforce configurable token, request, concurrency and retry budgets. Track provider-reported usage when available and label estimates. Reject over-budget or unknown-cost fixtures before the provider call. |
| FR-EVAL-001 | Version fixture sets, expected outputs and policy checks. Separate deterministic checks from opt-in live evaluation. Require all security scenarios to pass and record model and prompt versions for reproducibility. |
| FR-WF-001 | Persist triggers, definitions, step state and durable execution history. See section 12. |

## 9. LLM engineering

**FR-LLM-001.** In Phase 5, use a TypeScript adapter interface for configurable provider and model selection. Approved options are Gemini and Groq on verified free tiers and Ollama with compatible local models. Check actual model capabilities for generation, streaming, structured output, tool calls and embeddings. Verify eligibility, privacy terms, model license and, for local inference, hardware and latency before enablement. Missing credentials or unavailable models produce a clear unavailable state. Test doubles are confined to tests. Keep embedding model and index compatibility separate from chat fallback.

**FR-LLM-002.** Version instructions and templates. Pass tenant-authorized conversation history, summaries and retrieved snippets as delimited data with provenance. Bound tokens per run and preserve current user intent when truncating. Validate structured outputs and function calls with Zod before dispatch. Use per-call deadlines and capped backoff for retryable failures within the run budget. Use opt-in fallback only among approved, verified no-charge candidates that satisfy the same capability and data-handling requirements. Never forward sensitive data to an unapproved provider or replay a committed action. Stop on exhausted quotas, unknown billing eligibility or no eligible candidate. Acceptance uses one live generation with schema-valid output and usage evidence, plus fixtures for invalid JSON, timeout, throttling, injected context and exhausted budgets.

## 10. Model Context Protocol

**FR-MCP-001.** The application host owns user consent and run context. Its compatible client establishes protocol sessions, discovers tools and invokes registered schemas. The server exposes a curated catalog using the official TypeScript SDK, maps authenticated callers to server-derived AuthContext and invokes the same validated services as REST. Plan stdio for local Inspector and authenticated Streamable HTTP for remote use. Grant scoped credentials, validate tool output, log correlation and redacted outcomes, and return structured validation, permission, approval and execution errors. If resources or prompts are exposed, start with approved metadata and versioned templates under the same ACL checks. Never provide arbitrary queries or raw database access.

**FR-MCP-002.** Parameters are strict schemas. IDs use application identifiers, timestamps are ISO 8601, pagination limits are bounded and the organization is inferred from credentials. Page results contain items and optional nextCursor. CustomerView exposes id, name, permitted contact fields and version. LeadView adds status, priority and optional assignee. TaskView contains id, title, status, assignee, due time and version. StockView exposes item, location, unit, quantity and timestamp. MetricResult contains metric, numeric value or null, unit, scope and period. ReportResult includes id, status and snapshot time. KnowledgeHit contains document and chunk IDs, snippet, score and locator. Mutating tools apply the shared idempotency and approval policy. All tools must pass catalog discovery, schema validation and cross-tenant denial through MCP Inspector or an equivalent compatible client.

| Tool | Repository | Orqestra-AI-Automation |
| Category | Business Operations and Agentic AI Automation Platform |
| Purpose | Parameters | Result | Permission | Effect | Acceptance |
|---|---|---|---|---|---|---|
| get_customer | Look up one customer | customerId | CustomerView | crm.read | none | Missing or invisible ID returns NOT_FOUND |
| search_customers | Find customers | query, limit?, cursor? | Page<CustomerView> | crm.read | none | Paging is stable and excludes archived and foreign records |
| create_customer | Create a customer | name, email?, phone?, idempotencyKey | CustomerView | crm.write | creates one customer | Replay returns the same record |
| update_customer | Update customer fields | customerId, allowed patch, version, idempotencyKey | CustomerView | crm.write | updates one customer; sensitive changes require approval | Stale version reports CONFLICT |
| get_leads | List leads | status?, assigneeId?, cursor?, limit? | Page<LeadView> | lead.read | none | Tenant and allowed assignee filters hold |
| create_lead | Create a lead | name, source, customerId?, idempotencyKey | LeadView | lead.write | creates lead and one durable event | Foreign customer ID fails |
| update_lead_status | Transition a lead | leadId, status, version, idempotencyKey | LeadView | lead.write | stores transition event | Invalid transition yields CONFLICT |
| get_tasks | List work | status?, assigneeId?, overdue?, cursor?, limit? | Page<TaskView> | task.read | none | Overdue filter excludes completed tasks |
| create_task | Create assigned or unassigned work | title, dueAt?, customerId?, projectId?, assigneeId?, idempotencyKey | TaskView | task.write; task.assign when assigned | creates one task | Replay returns original task |
| assign_task | Change task ownership | taskId, assigneeId, version, idempotencyKey | TaskView | task.assign | stores assignment change | Inactive assignee fails |
| update_task | Update task details or state | taskId, allowed patch, version, idempotencyKey | TaskView | task.write | persists task change and state event if applicable | Unauthorized changes fail |
| get_inventory | List visible stock items | query?, locationId?, cursor?, limit? | Page<StockView> | inventory.read | none | Results honor location grants |
| check_stock | Read one position | itemId, locationId | StockView | inventory.read | none | Zero stock is distinguished from an unknown position |
| get_low_stock | Find positions below policy threshold | locationId?, cursor?, limit? | Page<StockView> | inventory.read | none | Boundary follows the configured comparator |
| get_business_metrics | Calculate a metric | metric, from, to, allowed filters? | MetricResult | analytics.read | none | Fixture values reconcile with source records |
| get_task_analytics | Calculate task metrics | from, to, projectId? | MetricResult | analytics.read | none | Disallowed projects do not enter counts |
| generate_report | Create a report snapshot | templateId, from, to, filters?, idempotencyKey | ReportResult | report.generate | creates one internal report; sharing is separate | Replay returns one report identifier |
| search_knowledge | Find grounded document passages | query, documentIds?, limit? | KnowledgeHit[] | knowledge.read plus document ACL | none | Unauthorized documents yield no hits |

## 11. Retrieval-augmented generation

**FR-RAG-001.** Upload authorized PDF, DOCX and TXT files with size, extension and content checks. Quarantine invalid inputs, extract and normalize text with source locators, split on headings where possible and preserve boundaries. Initial chunking proposal is about 800 tokens with 100 overlap. Store checksum, embedding model and source version. Use PostgreSQL pgvector at Phase 10 with an index and metric matched to the embedding model. Prepare replacement chunks before switching index versions. Deletion must stop retrieval promptly and clean references and stored content according to approved retention.

**FR-RAG-002.** Filter by tenant and document ACL before ranking or returning snippets. Retrieve bounded semantic candidates, delimit them as untrusted data and cite document/version and page, section or chunk. Abstain on insufficient evidence. Evaluate on a proposed fixture of at least 30 labeled questions across all supported formats. Target Recall@5 ≥ 0.85, at least 95% citation-supported scored claims and zero unauthorized snippets across adversarial cases. Re-index and deletion tests must show no stale active citations. Thresholds are proposed.

## 12. Workflow automation

**FR-WF-001** uses versioned definitions for manual, event and scheduled triggers, conditions, actions, AI steps, approvals, delays and notifications. Persist actor, tenant and inputs. Use durable step checkpoints, conditional transitions, approved retry classes with capped backoff, terminal failure history and operator-visible replay. Use a tenant/workflow/version/trigger key and individual effect keys for idempotency. Reauthorize queued work before effects. Phase 11 adds Redis and BullMQ for scheduled and durable background delivery. Keep database run state authoritative. Validate crash recovery between committing a step and acknowledging a job.

### FR-WF-002 · Lead processing

**Trigger and inputs.** lead.created. Required data includes lead ID and event ID. **Steps and conditions.** CRM Agent with get_leads and create_task. Classify synthetic leads, validate allowed priority, check follow-up policy, save priority via a scoped lead service and create task if applicable. **Approval.** Request approval when priority or follow-up policy requires it. **Output.** Lead classification, follow-up and one notification. **Failure behavior.** Provider unavailable leaves retryable classification and no follow-up write. **Acceptance.** Replaying the event creates at most one task and notification.

### FR-WF-003 · Overdue task monitoring

**Trigger and inputs.** Tenant schedule. Required data includes date, timezone and run key. **Steps and conditions.** Task Management Agent with get_tasks and get_task_analytics. Query overdue tasks deterministically, skip empty sets and summarize only accessible rows. **Approval.** Internal summary follows notification policy. **Output.** Manager notification with counts and links. **Failure behavior.** Retry delivery without re-running completed task reads. **Acceptance.** Frozen-time fixture excludes completed tasks and creates one notification.

### FR-WF-004 · Customer inquiry processing

**Trigger and inputs.** inquiry.received. Required data includes thread ID, customer and event ID. **Steps and conditions.** Communication Agent with get_customer and search_knowledge. Classify, retrieve allowed sources, produce and store a cited draft, then submit for approval. **Approval.** Exact recipient and draft require approval before sending. **Output.** Draft, approval and eventual delivery receipt. **Failure behavior.** Provider or retrieval failure leaves visible draft failure; uncertain send is reconciled before retry. **Acceptance.** Rejected, edited or expired draft cannot send; Phase 11 shows a draft-only run.

### FR-WF-005 · Daily operations reporting

**Trigger and inputs.** Tenant daily schedule. Required data includes period, template, timezone and run key. **Steps and conditions.** Reporting Agent with get_business_metrics and generate_report. Close the configured window, calculate deterministic metrics, summarize figures, save privately and notify authorized recipients. **Approval.** External distribution requires approval. **Output.** Snapshot, report artifact and internal notification. **Failure behavior.** Persist a metrics-only snapshot if narrative generation fails and mark narrative retryable. **Acceptance.** Reported totals reconcile and a repeated schedule produces one report.

### FR-WF-006 · Low inventory monitoring

**Trigger and inputs.** Schedule or stock movement. Required data includes item/location reference and event ID. **Steps and conditions.** Inventory Agent with get_low_stock and check_stock. Evaluate configured threshold and deduplicate repeated alerts within the approved alert window. **Approval.** Replenishment writes require separately approved workflow. **Output.** Shortage alert with quantity and location. **Failure behavior.** Missing threshold is a visible configuration error. **Acceptance.** Threshold fixture emits one alert and produces no automatic purchase.

### FR-WF-007 · Business document processing

**Trigger and inputs.** Upload or authorized re-index. Required data includes document ID, content version and checksum. **Steps and conditions.** Knowledge Agent uses scoped ingestion services, then search_knowledge for validation. Scan, extract, normalize, chunk, embed and atomically activate a complete index version. **Approval.** Re-index is permission-gated; publishing changes ACL only through authorized settings. **Output.** Index status and searchable citations. **Failure behavior.** Extraction fails safely, transient embedding errors retry, deleted documents never reactivate. **Acceptance.** Duplicate upload jobs do not duplicate chunks; permissions hold during re-index.

## 13. Non-functional requirements

All thresholds below are proposed acceptance targets. Report measured results separately.

| ID | Area | Measure |
|---|---|---|
| NFR-PERF-001 | Performance | p95 ≤ 500 ms for a 25-row indexed CRUD list, measured over 1,000 requests after warmup with 10 concurrent clients and 10,000 synthetic records per tenant; exclude external LLM time |
| NFR-SCALE-001 | Scalability | Benchmark 10 tenants with 10,000 rows each and verify list plans use tenant-aware indexes; increase a worker's concurrency limit only after queue and DB load tests |
| NFR-REL-001 | Reliability | Replay each critical mutation or job three times, including interruption after commit, with one durable result |
| NFR-AVAIL-001 | Availability | For the portfolio deployment, propose 99% monthly synthetic liveness outside approved maintenance; record probe cadence and measure over a full month before making claims |
| NFR-MAINT-001 | Maintainability | Typecheck and lint all workspaces and keep one shared contract per public schema; verify service reuse through REST and MCP |
| NFR-SEC-001 | Security | Pass the approved permissions matrix and two-tenant negative suite for every released tenant resource |
| NFR-PRIV-001 | Privacy | Use synthetic demo records; verify test log samples and response fixtures contain zero supplied secrets |
| NFR-A11Y-001 | Accessibility | Target WCAG 2.2 AA for core flows; verify keyboard use, labels, focus, and contrast plus automated scans with zero serious or critical findings |
| NFR-UX-001 | Usability | Have three participants complete the customer-to-follow-up script; propose at least two unassisted completions |
| NFR-RESP-001 | Responsiveness | Complete critical flows at 360, 768 and 1440 CSS pixels without horizontal page overflow except within accessible data-table containers |
| NFR-TEST-001 | Testability | Associate every released requirement and security negative path with a repeatable command, fixture and expected result |
| NFR-OBS-001 | Observability | Correlate each sampled HTTP mutation, tool call and workflow step to a request or run ID without exposing content or credentials |
| NFR-PORT-001 | Portability | Reproduce Phase 1 with documented PowerShell steps and Linux CI using external service URLs |
| NFR-COST-001 | Zero-cost development | Verify local core startup and default tests without paid accounts or credentials. Exhaust a free limit and prove no paid fallback, billable feature or further upstream call is attempted. Require explicit approval before any operation with uncertain financial exposure. |

## 14. UI and UX

**FR-UI-001.** Preserve the existing shell, theme preference and grouped sidebar. Use navy surfaces, violet/blue accents, readable typography, semantic tokens and dark/light contrast. Offer responsive forms and tables, meaningful loading, empty and error states, accessible dialogs and clear labeled actions. Dashboard figures require authorized real data and explain period and scope. Business pages support list, detail and allowed writes. The assistant shows history, stream, tool timeline, evidence and approval cards. Workflow, MCP, knowledge, reports and approval pages show real permissions, status and available operations. Acceptance covers keyboard navigation, focus restoration, real API errors, refresh and draft recovery across supported viewports.

## 15. Technology stack

See [stack and configuration](ARCHITECTURE.md#technology-and-configuration) for installed versions, purposes, dependency boundaries and delivery phases.

## 16. Windows development

**FR-FOUND-001.** Verify Phase 1 with PostgreSQL and Prisma from Windows 11 PowerShell and optional Docker. The approved PostgreSQL-first profile reports Redis as disabled when configured off. Enabled Redis participates in readiness. Defer pgvector to Phase 10 and Redis/BullMQ to Phase 11. [Database guidance](DATABASE.md#windows-native-development) gives setup order, runtime adjustments and acceptance checks.

## 17. Data architecture

**FR-DATA-001.** Use PostgreSQL and Prisma versioned migrations. Require tenant-scoped relationships, database uniqueness, transactionally consistent writes, append-only audit and verifiable restoration. Keep source data, calculated values and model narratives distinguishable. [Database requirements](DATABASE.md) separates observed models from proposed entities and specifies constraints, indexes, migrations, synthetic seeds and recovery.

## 18. API conventions

**FR-API-001.** Mount product routes under /api/v1 with stable plural resource names. Use JSON, ISO 8601 times in UTC and Zod request and response contracts. Return 201 for created records, 202 for durable asynchronous work and 204 for empty successful mutations where applicable. Return stable error code, message and request ID. Use 400 for validation, 401 for missing or invalid authentication, 403 for denied actions, 404 for invisible resource identifiers, 409 for conflict, 429 for limits and 503 for unavailable dependencies. Use bounded cursor pagination with a stable order and unique tie-breaker, allowlisted filters/sorts, rate-limit headers and explicit idempotency on critical writes. OpenAPI lists security and schemas. Every protected request derives AuthContext on the server. API tests compare routes to their documented contracts.

## 19. Security

**FR-SEC-001.** Implement every applicable control and verification in [SECURITY.md](SECURITY.md), including safe credentials, tenant boundaries, approved side effects, log redaction and untrusted AI inputs. Release requires all applicable security acceptance checks to pass. Development, screenshots and portfolio demonstrations use synthetic data.

## 20. Testing and evaluation

| Layer | Required evidence |
|---|---|
| Unit and regression | Vitest passes all shared validation, state transitions, calculations, retry and policy fixtures. Each confirmed regression gains a targeted check. |
| API integration | Supertest passes status, body, rate-limit, auth and two-tenant denial fixtures against the real middleware. |
| Database | Apply migration to an empty disposable database, validate constraints, rollback of failed transactions and concurrent writes, then check migration status. |
| Browser | Playwright covers login, business MVP, theme, assistant, approvals and key failure paths as each becomes available. Run core flows by keyboard. |
| LLM and agents | Test provider contracts, invalid outputs and budgets locally; run opt-in real-provider suites. Proposed benchmark accepts at least 90% of approved positive cases and zero unauthorized effects. |
| MCP | Discover and invoke every released schema, with a positive and denied call where appropriate. |
| RAG | Meet the labeled retrieval, citation, ACL and injected-content targets in section 11. |
| Workflows | Execute every template against deterministic fixtures, including retries, outage recovery, duplicate events and denied approvals. |

## 21. Cost management

Develop without additional paid subscriptions, tools, premium libraries or infrastructure. Use free local tools and verified no-charge services, including GitHub Actions within quota. A runtime coding-assistant subscription must never be required. Confirm exact free-tier account, model, endpoint and feature. Stop when eligibility is unknown or quotas are exhausted. Application budgets supplement provider billing controls. Require explicit approval before any paid or uncertain-cost operation. Estimate production hosting, database, storage, network, backup, messaging, monitoring, inference and licensing costs separately. Review direct and transitive dependency licenses, UI assets, model weights and integration terms before redistribution or commercial deployment.

## 22. Development phases

[PLANS.md](PLANS.md) is the companion delivery plan and owns the Phase 0–16 sequence, dependencies, tests and exit gates. Phase 1 is the first proposed implementation milestone.

## 23. Traceability

| ID | Module and requirement | Priority | Phase | Component | Verification | Status |
|---|---|---|---|---|---|---|
| FR-AUTH-001 | Identity and users | P0 | 2 | User, Session, Invitation | A replayed refresh token fails and revokes its session family | Proposed behavior; model scaffold |
| FR-ORG-001 | Organization management | P0 | 2 | Organization, Membership, Invitation | A user in two organizations sees only the active organization's membership list | Proposed behavior; model scaffold |
| FR-RBAC-001 | Role-based access control | P0 | 2 | Membership, AuditEvent | Run the role matrix and prove a revoked grant fails on the next protected request | Proposed behavior; model scaffold |
| FR-CRM-001 | Customer management | P0 | 3 | Customer, CustomerInteraction | Create, find, update and archive a customer while preserving its interaction history | Proposed |
| FR-LEAD-001 | Lead management | P0 | 3 | Lead, LeadStatusHistory | A lead moves through valid stages with one history entry per transition | Proposed |
| FR-TASK-001 | Task management | P0 | 3 | Task, TaskStatusHistory | A completed task disappears from overdue results and remains in history | Proposed |
| FR-PROJ-001 | Project management | P0 | 3 | Project, ProjectMember, Milestone, Task | Closing a project follows the approved open-task policy and reports exact counts | Proposed |
| FR-PEOPLE-001 | Employees and departments | P1 | 4 | Employee, Department, DepartmentAssignment | Transfer an employee without breaking historical ownership or exposing another department | Proposed |
| FR-INV-001 | Inventory and resources | P1 | 4 | InventoryItem, StockLocation, StockBalance, StockMovement, Resource | Concurrent debits preserve balance and every accepted movement is auditable | Proposed |
| FR-OPS-001 | Operations and service management | P1 | 4 | ServiceRequest, ServiceEvent, Task | Reassignment and resolution are visible in chronological history | Proposed |
| FR-COMM-001 | Communication management | P1 | 14 | CommunicationThread, Message, DeliveryAttempt, ApprovalRequest | Rejected, expired or modified draft never sends; an approved send executes once | Proposed |
| FR-AN-001 | Business analytics | P1 | 13 | Task, Lead, StockMovement and metric read models | Fixture totals and returned drill-down counts reconcile exactly | Proposed |
| FR-REP-001 | Reporting | P1 | 13 | ReportTemplate, ReportRun, ReportArtifact | Every exported value matches the stored snapshot and unauthorized export fails | Proposed |
| FR-NOTE-001 | Notifications | P1 | 12 | Notification, NotificationPreference | Repeat delivery yields one notification and only the recipient can mark it read | Proposed |
| FR-INTEG-001 | Integrations and optional n8n | P1 | 14 | Integration, IntegrationEvent, SecretReference | Core stays available offline; webhook replay, cross-tenant access, invalid approval and unsafe exports fail checks | Approved; pending implementation |
| FR-AUD-001 | Audit logs | P1 | 12 | AuditEvent | Actor, tenant and approval ID can be traced for every gated operation | Proposed |
| FR-SET-001 | Organization settings | P0 | 2 | Organization.settings, AuditEvent | Neutral General onboarding and tenant-scoped preset changes | General approved; model scaffold only |
| FR-AI-001 | Assistant | P1 | 6 | Assistant UI and conversation API | Real provider plus transcript reload | Proposed |
| FR-AI-002 | Orchestrator | P1 | 7 | AI engine | Malformed plan and allowed execution | Proposed |
| FR-APPROVAL-001 | Exact action approval | P1 | 12 | Approval service | Reject modified payload | Proposed |
| FR-MON-001 | Run monitoring | P1 | 7–8 | Run persistence and UI | Reconnect after partial failure | Proposed |
| FR-USAGE-001 | LLM usage and budgets | P1 | 5 | Metered provider | Over-budget and unknown-cost calls blocked | Approved; pending implementation |
| FR-EVAL-001 | Evaluation fixtures | P1 | 15 | Evaluation harness | Security fixture suite passes | Proposed |
| FR-LLM-001 | Provider abstraction | P1 | 5 | Provider package | Each enabled adapter passes model capability and live schema-valid generation checks | Approved; pending implementation |
| FR-LLM-002 | Context, structured calls and fallback | P1 | 5–7 | Provider and tool registry | Invalid tool arguments and unapproved or paid fallback rejected | Approved; pending implementation |
| FR-MCP-001 | MCP boundary and clients | P1 | 9 | MCP package and application host | Inspector discovery and scoped invocation | Proposed |
| FR-MCP-002 | MCP catalog | P1 | 9–14 | Registry and service layer | Per-tool checks in section 10 | Proposed |
| FR-RAG-001 | Versioned document index | P1 | 10 | Ingestion and PostgreSQL | Re-index and deletion | Proposed |
| FR-RAG-002 | Scoped cited retrieval | P1 | 10 | Knowledge service | Labeled retrieval and ACL tests | Proposed |
| FR-WF-001 | Durable workflow execution | P1 | 11 | BullMQ worker and run store | Interrupt, replay and reconcile | Proposed |
| FR-UI-001 | Accessible operational UX | P0 | 1–16 | Web workspace | Keyboard and viewport flows | Partial foundation |
| FR-FOUND-001 | Windows foundation | P0 | 1 | Prisma and API | Live PostgreSQL readiness | Partial foundation |
| FR-DATA-001 | Database lifecycle | P0 | 1–16 | Prisma and repositories | Migration and transaction checks | Partial foundation |
| FR-API-001 | REST contract | P0 | 1–16 | Express | API contract fixtures | Partial foundation |
| FR-SEC-001 | Release security controls | P0 | 2–16 | API and tool boundaries | Security release tests | Partial foundation |
| FR-AGENT-CRM-001 | Customer history and follow-up | P1 | 8 | AI engine and tool registry | Fixture finds the correct customer and records one authorized write across retries | Proposed |
| FR-AGENT-TASK-001 | Task ownership and follow-up | P1 | 8 | AI engine and tool registry | A follow-up is created once and unauthorized assignment fails | Proposed |
| FR-AGENT-AN-001 | Metric interpretation | P1 | 8 | AI engine and tool registry | All quoted values match the deterministic fixture | Proposed |
| FR-AGENT-OPS-001 | Service coordination | P2 | 14 | AI engine and tool registry | Known SLA case is accurately triaged and an ungranted dispatch is blocked | Proposed |
| FR-AGENT-INV-001 | Stock visibility | P2 | 14 | AI engine and tool registry | Balances reconcile and inaccessible locations are excluded | Proposed |
| FR-AGENT-COMM-001 | Customer response drafting | P2 | 14 | AI engine and tool registry | No send before approval and an edited draft invalidates approval | Proposed |
| FR-AGENT-REP-001 | Report coordination | P2 | 14 | AI engine and tool registry | Narrative figures match the persisted report snapshot | Proposed |
| FR-AGENT-KNOW-001 | Knowledge retrieval | P2 | 14 | AI engine and tool registry | Unauthorized documents never surface and unsupported answers abstain | Proposed |
| FR-WF-002 | Lead processing | P1 | 11 | Workflow runner and scoped services | Replaying the event creates at most one task and notification | Proposed |
| FR-WF-003 | Overdue task monitoring | P1 | 11 | Workflow runner and scoped services | Frozen-time fixture excludes completed tasks and creates one notification | Proposed |
| FR-WF-004 | Customer inquiry processing | P1 | 11–14 | Workflow runner and scoped services | Rejected, edited or expired draft cannot send; Phase 11 shows a draft-only run | Proposed |
| FR-WF-005 | Daily operations reporting | P1 | 11 | Workflow runner and scoped services | Reported totals reconcile and a repeated schedule produces one report | Proposed |
| FR-WF-006 | Low inventory monitoring | P1 | 11 | Workflow runner and scoped services | Threshold fixture emits one alert and produces no automatic purchase | Proposed |
| FR-WF-007 | Business document processing | P1 | 11 | Workflow runner and scoped services | Duplicate upload jobs do not duplicate chunks; permissions hold during re-index | Proposed |
| NFR-PERF-001 | Performance | P1 | 15–16 | Relevant component and test harness | p95 ≤ 500 ms for a 25-row indexed CRUD list, measured over 1,000 requests after warmup with 10 concurrent clients and 10,000 synthetic records per tenant; exclude external LLM time | Target unverified |
| NFR-SCALE-001 | Scalability | P1 | 15–16 | Relevant component and test harness | Benchmark 10 tenants with 10,000 rows each and verify list plans use tenant-aware indexes; increase a worker's concurrency limit only after queue and DB load tests | Target unverified |
| NFR-REL-001 | Reliability | P1 | 15–16 | Relevant component and test harness | Replay each critical mutation or job three times, including interruption after commit, with one durable result | Target unverified |
| NFR-AVAIL-001 | Availability | P1 | 15–16 | Relevant component and test harness | For the portfolio deployment, propose 99% monthly synthetic liveness outside approved maintenance; record probe cadence and measure over a full month before making claims | Target unverified |
| NFR-MAINT-001 | Maintainability | P1 | 1–16 | Relevant component and test harness | Typecheck and lint all workspaces and keep one shared contract per public schema; verify service reuse through REST and MCP | Target unverified |
| NFR-SEC-001 | Security | P1 | 15–16 | Relevant component and test harness | Pass the approved permissions matrix and two-tenant negative suite for every released tenant resource | Target unverified |
| NFR-PRIV-001 | Privacy | P1 | 15–16 | Relevant component and test harness | Use synthetic demo records; verify test log samples and response fixtures contain zero supplied secrets | Target unverified |
| NFR-A11Y-001 | Accessibility | P1 | 15–16 | Relevant component and test harness | Target WCAG 2.2 AA for core flows; verify keyboard use, labels, focus, and contrast plus automated scans with zero serious or critical findings | Target unverified |
| NFR-UX-001 | Usability | P1 | 15–16 | Relevant component and test harness | Have three participants complete the customer-to-follow-up script; propose at least two unassisted completions | Target unverified |
| NFR-RESP-001 | Responsiveness | P1 | 15–16 | Relevant component and test harness | Complete critical flows at 360, 768 and 1440 CSS pixels without horizontal page overflow except within accessible data-table containers | Target unverified |
| NFR-TEST-001 | Testability | P1 | 15–16 | Relevant component and test harness | Associate every released requirement and security negative path with a repeatable command, fixture and expected result | Target unverified |
| NFR-OBS-001 | Observability | P1 | 15–16 | Relevant component and test harness | Correlate each sampled HTTP mutation, tool call and workflow step to a request or run ID without exposing content or credentials | Target unverified |
| NFR-PORT-001 | Portability | P1 | 1–16 | Relevant component and test harness | Reproduce Phase 1 with documented PowerShell steps and Linux CI using external service URLs | Target unverified |
| NFR-COST-001 | Zero-cost development | P0 | 0–16 | Runtime, CI and provider policy | Local startup and tests need no paid accounts; exhausted quotas cannot trigger paid calls | Approved policy; runtime target unverified |

## 24. Risks and mitigation

| Risk | Mitigation and checkpoint |
|---|---|
| Docker engine unavailable and fresh baseline replay pending | Prefer native PostgreSQL, use a fresh database and review the migration before Phase 1 writes |
| Tenant leakage and confused authorization | Derive context server-side, test two tenants, authorize services and enforce tenant-aware relationships |
| LLM injection, hallucination and unintended writes | Separate data from prompts, validate structured output, restrict tools, confirm effects and require approvals |
| Queue duplicates and ambiguous side effects | Persist effect keys and reconcile external delivery before retry |
| MCP or provider changes | Pin compatible versions, verify capabilities and run contract and Inspector tests |
| Quotas or bills | Apply budgets and opt-in live tests with owner approval before paid use |
| Learning curve and scope | Explain decisions in each milestone and finish one vertical slice at a time |
| Missing Git metadata | Recover or identify the intended checkout before establishing release history |

## 25. Definition of done

- **Requirement.** An approved requirement links to its implementation, acceptance evidence, negative cases and accurate status.
- **Module.** Approved UI, routes, validated data, tenant grants, migrations and documentation work together and pass relevant tests.
- **Phase.** Prerequisites, tests and exit gates in [PLANS.md](PLANS.md) pass. Record unresolved work and seek sign-off before proceeding.
- **Project.** All approved release scope passes its gates. Demonstrate backup restore, live security checks, synthetic portfolio scenarios and reproducible deployment after owner approval.

## 26. Decisions and open questions

The existing `logistics` default tags organizations whose caller omits businessType, which assumes an industry despite an industry-neutral platform. General is the approved neutral onboarding option, with explicit, editable industry presets. Use Logistics, Warehousing and Facility Management for synthetic examples. Review existing-value handling, the neutral value, and any follow-up migration with the owner before implementation.

Durable constraints are the existing stack, code-enforced authorization, tenant scope and no simulated runtime AI. The Windows-native PostgreSQL-first sequence and feature-gated Redis were approved for Phase 1. Decide persona-to-role mapping, RLS scope, mapping of existing industry values, exact provider models, terms and budgets, MCP remote credential model, retention and recovery targets, approval policy and deployment costs before their phases. Early releases may use test-only fixtures and narrow domain service slices. Any provisional implementation behavior must be recorded and approved before enabling it externally.
