# Orqestra AI database guide

## Existing schema

Source: `packages/db/prisma/schema.prisma`. Prisma maps `Organization`, `User` and `Membership` to `organizations`, `users` and `memberships`. Models use cuid primary keys. Organization slug and user email are unique. Membership foreign keys reference a user and organization with cascade deletes, a unique user/organization pair and an organization index. Role and user status are enums. Organization carries JSON settings and currently defaults to logistics. The baseline migration is recorded as 20261212100947. The initial seed is a placeholder.

The existing database default remains `logistics`. General is the approved neutral future onboarding option. Review mapping and migration strategy separately before changing persisted defaults. Orqestra's PostgreSQL stays authoritative for all application state and audit records. n8n uses its own storage and interacts through scoped APIs with no Orqestra database credentials.

## Proposed entities and integrity

See [detailed data design](docs/database-design.md) for the entity catalog. Foreign keys link membership to users/organizations, customer to leads/tasks/communications, project to tasks, documents to versioned chunks, runs to steps and approvals, and stock movements to items and locations. For tenant-owned relations, include tenant identity in keys or constraints where supported and enforce same-tenant relations in scoped services. Add indexes beginning with organization and using domain filters plus stable sort keys. Document global identity exceptions. Use transactions for owner membership creation, stock balance/ledger, state transitions and effect records. Protect sensitive writes with idempotency and conflict detection.

Keep audit events append-only. Business data uses soft deletion where appropriate. Define hard deletion, log retention, attachment retention and legal obligations before production. Use synthetic fixtures seeded deterministically and idempotently after Phase 2 password handling. Keep test data distinct from demo data.

## Windows-native development

Phase 1 uses native PostgreSQL 17.12 and Prisma 7.10.1. Configure the ignored root `.env` with the primary `DATABASE_URL` and the distinct disposable `SHADOW_DATABASE_URL`. Keep both values server-side. `orqestra_dev` owns both databases and has `USAGE` and `CREATE` on `public`, with login enabled and no superuser, CREATEDB or CREATEROLE privileges. For the usual local profile set `REDIS_ENABLED=false`. Compose is optional and the separate PostgreSQL 17 container uses loopback port 5433.

## Migration runbook

On 2026-12-12, `npm run db:migrate -- --name init --create-only` passed through the root wrapper `npm run migrate -w @orqestra/db`. The inner npm invocation lacked its own `--` separator, so Prisma ran `migrate dev` with neither requested option. It created `20261212100947` and applied it to the development primary before approval. The retained SQL checksum matches the one completed history entry, and Prisma reports no schema drift. Preserve the applied directory name, SQL bytes and migration history.

Use the installed CLI directly from the database workspace. The first four commands check the schema, regenerate application-side types, inspect migration history and preview baseline SQL from the model file. The last command in this block checks a live database against the schema without applying SQL. On `--exit-code`, 0 means no difference, 2 means a difference, and 1 means an error.

```powershell
Push-Location packages/db
try {
    & ../../node_modules/.bin/prisma.cmd validate
    & ../../node_modules/.bin/prisma.cmd generate
    & ../../node_modules/.bin/prisma.cmd migrate status
    & ../../node_modules/.bin/prisma.cmd migrate diff --from-empty --to-schema prisma/schema.prisma --script
    & ../../node_modules/.bin/prisma.cmd migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code
} finally {
    Pop-Location
}
```

**Mandatory gate before schema writes.** Obtain explicit owner approval for the action, target, and expected writes. Verify the connected database name and owner, permissions, current history, pending files and the distinct disposable shadow target. A locally configured shadow database can be soft-reset by `migrate dev`. Treat create-only as permission to write there, and use an isolated authoring primary too, since `migrate dev` can apply existing pending migrations. Abort on drift, unexpected pending migrations or any reset prompt.

The following commands are for **future approved work**. The retained baseline is already recorded on the development primary.

```powershell
# From packages/db. Author a future migration on an approved isolated database.
& ../../node_modules/.bin/prisma.cmd migrate dev --name descriptive_change --create-only

# After a separate approval of the generated SQL and exact target and all pending files.
& ../../node_modules/.bin/prisma.cmd migrate deploy
& ../../node_modules/.bin/prisma.cmd migrate status
```

`migrate deploy` applies pending reviewed files and does not use the shadow database. For a fresh replay, use a process-scoped primary URL and verify the effective datasource and exact pending list with `migrate status` before deploy. Prisma 7.10.1 rejected an empty shadow override during validation. A syntactically valid, unreachable shadow placeholder kept the protected shadow out of the replay configuration. Restore the original process settings afterwards and keep connection strings out of terminal output. Local, CI and deployment schema writes follow the same approval gate for their respective targets. Confirm each replay or release run separately. Never use a reset to resolve drift without explicit authorization.

## Extension and Redis timing

Core tenancy schema requires neither pgvector nor trigram search. The PostgreSQL 17 Compose profile does not mount the extension bootstrap. The existing `infra/postgres/init.sql` is retained for future approved provisioning. Verify pgvector permissions and dimensional compatibility in Phase 10. Introduce pg_trgm with its first approved search dependency. Redis and BullMQ become required when the durable worker is enabled in Phase 11. The active readiness profile is described in [ARCHITECTURE.md](ARCHITECTURE.md#postgresql-first-profile).

## Backup and recovery

Before deployment, define data retention, RPO and RTO with the owner. Starting proposal is daily encrypted PostgreSQL backups and a restore drill to an isolated database before release. Proposed RPO is 24 hours and RTO is 4 hours. Include document objects and restore metadata where relevant. Validate migration history, schema constraints, sample business counts and object references after restoration. Use least-privilege backup credentials and record timings and evidence without exposing secrets.
