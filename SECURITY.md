# Orqestra AI security requirements

[FR-SEC-001](SPEC.md#19-security) incorporates these controls. Most are proposed. [PROGRESS.md](PROGRESS.md) records observed foundation behavior.

| Control | Enforcement and release evidence |
|---|---|
| Identity | Use Argon2id password hashes with reviewed settings, fail generically and throttle repeated failures. Test disabled users, disclosure through response differences and password reset/rotation once released. |
| Sessions and CSRF | Issue short-lived credentials and rotate/revoke refresh sessions. Store refresh material hashed and use HttpOnly, Secure and appropriate SameSite cookie settings. Protect cookie-authenticated mutations with origin checks and a CSRF mechanism appropriate to deployment. Test refresh replay and cross-site mutations. |
| Authorization and organization isolation | Derive AuthContext server-side and apply role, department, record and document grants at service/repository boundaries. Recheck queued and approved actions. Test each resource with two tenants, forged IDs and revoked grants. Review RLS separately. |
| Database and validation | Validate API, tool and provider contracts with Zod. Use parameterized Prisma queries, including reviewed tagged SQL for vectors. Allowlist identifiers, sort keys and transitions. Prove malformed inputs do not alter queries or durable state. |
| Browser and API | Restrict CORS, apply appropriate response headers, preserve output escaping, sanitize rich content and cap bodies, uploads and request rates. Scope a Swagger-compatible CSP while retaining other applicable headers. Test structured 429 and sanitized failures. |
| Secrets and logging | Use runtime environment variables or approved secret references. Keep secrets out of source, screenshots, logs and client code. Redact cookie, authorization, credentials and uploaded content. Maintain template keys without real values and run repository and log-fixture secret scans. |
| AI and MCP | Treat messages, emails, uploaded files, retrieved text and tool outputs as untrusted. Delimit them, validate structured arguments, enforce allowlists and server-side grants, and omit raw database access. Test injected instructions, transport authentication, cross-tenant calls and budget limits. |
| RAG and files | Bound file type, size and extraction work. Enforce tenant and document ACLs on storage, indexing, retrieval and citations. Verify revoked or deleted documents cannot be read or restored by a late job. |
| Approvals and integrity | Bind decisions to tenant, immutable action payload, version, expiry and authorizer. Recheck permission at execution, reject modifications and use transactional effect keys. Test expiry, denial, competing executors and replay. |
| Audit and dependencies | Maintain immutable security events with actor, tenant, action, outcome and correlation IDs. Use locked installs and dependency advisory checks in CI, reviewing exceptions before release. |
| Cost and external effects | Enforce per-run duration, call and token budgets. Keep sending, external connectors and billable activation gated by policy and owner approval. Test over-budget calls and ambiguous delivery outcomes. |

## Provider and connector controls

- Verify the exact provider account, model, endpoint, data terms and free-tier eligibility before enablement. Keep credentials server-side. Apply per-tenant request and token limits, deadlines and bounded retries. Reject paid, unverified or incompatible fallback candidates before sending any payload.
- Authenticate webhooks in both directions. Derive organization and permissions from the verified integration identity. Validate request shape, time, replay key, workflow version and destinations. Never trust a tenant identifier supplied by payload alone. Use loopback for the isolated local demonstration and authenticated TLS for networked integrations.
- Approvals bind actor, organization, payload, destination and expiry. Recheck approval and permission before executing the effect. Correlate dispatch, attempts, callbacks and provider receipts in a redacted backend audit record. Handle duplicate and ambiguous results through idempotency and reconciliation.
- Keep workflow credentials in the approved deployment credential store. Scan exported n8n JSON for embedded secrets, headers, credential identifiers and tenant data. Bind credentials separately on import. n8n gets no direct database access and cannot alter approval state.
- Verify dependency and model license obligations, n8n and AutomateJoy terms, and any financial exposure before proposing redistribution, embedding or customer-facing deployment.

## Foundation controls and remaining work

Schema writes require explicit approval for the verified target and operation. The [migration runbook](DATABASE.md#migration-runbook) distinguishes read-only checks, authoring, and application.

- Readiness returns a fixed dependency error and the server avoids logging raw driver exceptions. Isolated failure checks verified the sanitized response.
- Optional Compose services bind to loopback. Hosted CI and Docker execution evidence are tracked separately.
- Swagger and OpenAPI receive Helmet headers. Swagger has a scoped content security policy; endpoint tests verify headers.
- Tenant models exist. Authentication, authorization, approval policies and production security review are pending.
