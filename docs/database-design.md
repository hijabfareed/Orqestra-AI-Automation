# ORQESTRA AI - Database Design

This is the proposed entity catalog. See [DATABASE.md](../DATABASE.md) for the existing schema and migration runbook. Introduce pgvector in Phase 10. Use Prisma unsupported vector fields and parameterized similarity queries. Confirm the vector dimension against the chosen embedding model before defining the index.

## Conventions
- Every tenant table has `organizationId` (indexed, first column in composite indexes) and `createdAt`, `updatedAt`.
- Business records use soft delete (`deletedAt`). Audit/log tables are append-only.
- IDs: `String @id @default(cuid())` (or uuid).
- Enums in Prisma for statuses; org-specific variability in `settings`/`customFields` JSONB.
- Defense in depth: repositories require `organizationId`; optional RLS policies on tenant tables.

## Entity groups

### Identity and tenancy
- `organizations` (name, slug, businessType, settings JSONB: domain config, modules enabled, approval policies defaults, branding)
- `users` (email unique, passwordHash, name, status, lastLoginAt)
- `memberships` (userId, organizationId, role) - supports a user in many orgs; unique (userId, organizationId)
- `roles` / `permissions` (custom roles later; v1 uses fixed enum role + permission map in code)
- `refresh_tokens` (userId, tokenHash, familyId, expiresAt, revokedAt, userAgent, ip)
- `api_keys` (organizationId, name, keyHash, scopes, lastUsedAt, revokedAt) - also used as MCP service tokens
- `integration_credentials` (organizationId, provider, encryptedSecret, iv, tag)

### CRM and sales
- `customers` (name, email, phone, company, type, status, ownerId, address JSONB, customFields JSONB, isSensitiveFieldsChangedAt)
- `contacts` (customerId, name, email, phone, role)
- `leads` (customerId?, name, email, source, status [NEW, CONTACTED, QUALIFIED, PROPOSAL, WON, LOST], priority, score, aiClassification JSONB, assignedToId, notes)
- `lead_status_history` (leadId, from, to, changedById, actorType [USER|AGENT|WORKFLOW])
- `interactions` (customerId/leadId, type, summary, occurredAt)

### Work management
- `projects` (name, status, ownerId, startDate, dueDate)
- `tasks` (projectId?, title, description, status, priority, assigneeId, creatorId, dueDate, relatedCustomerId?, source [MANUAL|AGENT|WORKFLOW], completedAt)
- `task_comments`

### People
- `employees` (userId?, employeeCode, department, title, skills, status, managerId, hireDate)

### Inventory and operations
- `inventory_items` (sku unique per org, name, category, unit, quantity, reorderLevel, locationId, cost)
- `locations` (warehouse/facility, type, address)
- `stock_movements` (itemId, delta, reason, referenceId, actorId) - quantity derived/validated from movements
- `service_requests` (type, facility/location, status, priority, assigneeId, slaDueAt) - operations and service management
- `resources` (assets/vehicles/equipment, status, locationId)

### Communication
- `communications` (customerId, channel, direction, subject, body, status [DRAFT|PENDING_APPROVAL|SENT|FAILED], draftedBy [USER|AGENT], sentAt, approvalRequestId)
- `notifications` (userId, type, title, body, readAt, link)

### Analytics and reporting
- `reports` (type, title, parameters JSONB, content JSONB/markdown, generatedBy, status, sourceRunId)
- `metric_snapshots` (metricKey, value, period, capturedAt) - cached aggregates for dashboards
- Dashboards use live aggregate queries first; snapshots added when needed.

### Knowledge / RAG
- `documents` (title, filename, mimeType, sizeBytes, storageKey, checksum, status [UPLOADED|PROCESSING|READY|FAILED], uploadedById, visibility [ORG|ROLE|PRIVATE], allowedRoles)
- `document_chunks` (documentId, organizationId [denormalized for filtering], chunkIndex, content, tokenCount, page, `embedding vector(N)`, embeddingModel)
  - Index: HNSW on `embedding vector_cosine_ops`; btree on (organizationId, documentId)

### AI platform
- `agents` (key, name, description, systemPromptVersion, allowedTools, enabled, config) - org-level overrides
- `conversations` (userId, title) and `messages` (conversationId, role, content, structuredContent JSONB, citations JSONB)
- `agent_runs` (conversationId?, orchestratorRunId, agentKey, status, input, plan JSONB, outputSummary, startedAt, finishedAt, error, parentRunId, stepCount)
- `agent_steps` (runId, index, type [PLAN|LLM|TOOL|DELEGATE|VALIDATE], input, output, status, durationMs)
- `tool_executions` (runId?, source [AGENT|MCP|WORKFLOW], toolName, arguments JSONB, result JSONB, status, error, durationMs, actorUserId, apiKeyId?)
- `llm_usage` (organizationId, userId?, runId?, provider, model, promptTokens, completionTokens, costEstimate, latencyMs, purpose)
- `evaluation_cases` / `evaluation_runs` / `evaluation_results` (prompt, expectedTools, expectedOutcome, score, details)

### Workflows and approvals
- `workflows` (name, description, enabled, triggerType, triggerConfig JSONB, definition JSONB, version)
- `workflow_runs` (workflowId, version, status [QUEUED|RUNNING|WAITING|SUCCEEDED|FAILED|CANCELLED], triggerPayload, startedAt, finishedAt, error)
- `workflow_step_runs` (runId, stepKey, type, status, attempt, input, output, error, scheduledFor)
- `approval_policies` (organizationId, actionType, requiresApproval, approverRole)
- `approval_requests` (actionType, payload JSONB, payloadHash, requestedByType/Id, status [PENDING|APPROVED|REJECTED|EXPIRED|EXECUTED|FAILED], decidedById, decidedAt, reason, expiresAt, runId?, workflowRunId?)

### Cross-cutting
- `audit_logs` (organizationId, actorType, actorId, action, entityType, entityId, before/after JSONB, ip, requestId, createdAt) - append-only (revoke UPDATE/DELETE for app role)
- `idempotency_keys` (organizationId, key, route, requestHash, responseStatus, responseBody, expiresAt) unique (organizationId, key, route)
- `file_objects` if file storage metadata is generalized (local disk in dev; S3-compatible/Render disk in prod)

## Key relationships
Organization 1-N (nearly everything). User N-N Organization via memberships. Customer 1-N Leads/Tasks/Communications. Project 1-N Tasks. Document 1-N DocumentChunks. AgentRun 1-N AgentSteps/ToolExecutions; AgentRun self-reference for delegation. ApprovalRequest links to AgentRun or WorkflowRun and gates a Communication or other action.

## Indexing highlights
(organizationId, status), (organizationId, assigneeId, status, dueDate) on tasks, (organizationId, email) unique on customers (partial where not deleted), (organizationId, sku) unique, trigram index on customer name for search, HNSW on chunk embeddings.

## Migration plan
Phase 1 uses the retained organizations, users and memberships baseline. See the [migration runbook](../DATABASE.md#migration-runbook) for verification and approval gates. Introduce vector support in Phase 10 and trigram search when needed by an approved feature. Each phase adds its own reviewed Prisma migrations and synthetic demo data. The current seed script is a placeholder.
