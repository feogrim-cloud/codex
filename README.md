# SEO Pulse (Yandex Webmaster Analytics SaaS)

## 1. Solution Summary
SEO Pulse is a multi-tenant SaaS platform for SEO teams that connects to Yandex Webmaster via OAuth, stores operational snapshots and historical aggregates in PostgreSQL, runs sync/export jobs in BullMQ, and serves analytics through a Next.js App Router UI and API routes.

## 2. Functional Requirements
- Auth: sign up/sign in/sign out/reset password, workspace memberships, RBAC roles.
- Integration: Yandex OAuth, token storage, host import, health checks, reconnect/disconnect.
- Projects: host inventory, verification status, sync policy, regions/devices.
- Analytics: query metrics (position, impressions, clicks, CTR), comparison modes, trends.
- Jobs: manual/scheduled sync, historical backfill, export generation.
- Exports: CSV/XLSX/JSON, history and downloadable artifacts.
- Admin: audit logs, API error logs, sync/job visibility.

## 3. Non-Functional Requirements
- Multi-tenant data isolation by `workspaceId`.
- Secure token handling (encrypted fields, server-only usage).
- Queue-based retries/backoff for external API reliability.
- Indexed analytics storage for server-side pagination/filtering.
- Observability via structured logs and audit events.

## 4. Assumptions
- OAuth secrets are configured externally and never sent to the client.
- Encryption key is supplied via `TOKEN_ENCRYPTION_KEY`.
- Large exports and historical backfills are async-only via jobs.
- MOCK_MODE is used for local development without live Yandex API.

## 5. Risks
- Yandex API quota/rate limits may delay full backfills.
- Token refresh policies can change and require integration updates.
- Very large snapshot volumes may require partitioning strategy.

## 6. Recommended Architecture
- **Frontend (Next.js)**: App Router pages for onboarding, analytics, exports, admin.
- **API layer (Next route handlers)**: auth/session/project/analytics endpoints.
- **Integration SDK (`packages/integrations`)**: typed Yandex API wrapper.
- **Data layer (`packages/db`)**: Prisma schema with operational + historical split.
- **Jobs (`packages/jobs`)**: BullMQ workers for sync/backfill/export.
- **Infra**: Docker Compose with Postgres + Redis, GitHub Actions CI.

## 7. Database Schema / ERD
```mermaid
erDiagram
  User ||--o{ Session : has
  User ||--o{ Membership : has
  Workspace ||--o{ Membership : has
  Workspace ||--o{ IntegrationConnection : has
  Workspace ||--o{ Project : has
  Workspace ||--o{ SyncJob : has
  Workspace ||--o{ ExportJob : has
  IntegrationConnection ||--o{ OAuthToken : has
  IntegrationConnection ||--o{ IntegrationHealth : has
  IntegrationConnection ||--|| ExternalAccount : has
  Project ||--o{ QueryMetricSnapshot : has
  Query ||--o{ QueryMetricSnapshot : has
  Project ||--o{ DailyAggregate : has
  Project ||--o{ MonthlyAggregate : has
  SyncJob ||--o{ JobAttempt : has
```

### Raw / Normalized / Aggregate split
- **Raw/Operational**: `query_metric_snapshot` rows by date + dimensions.
- **Normalized dimensions**: `project`, `query`, `integration_connection`.
- **Aggregates**: `daily_aggregate`, `monthly_aggregate`.

## 8. Project Structure
- `apps/web`: Next.js UI + API routes.
- `packages/db`: Prisma schema + seed.
- `packages/integrations`: typed Yandex integration SDK + tests.
- `packages/jobs`: BullMQ worker/processors.
- `.github/workflows`: CI pipeline.

## 9. UI Routes
- `/` landing
- `/auth/sign-in`, `/auth/sign-up`
- `/onboarding`
- `/integrations/yandex`
- `/projects`, `/projects/[projectId]`
- `/analytics/queries`, `/analytics/queries/[queryId]`
- `/analytics/urls`
- `/exports`
- `/team/members`, `/team/settings`
- `/admin/jobs`, `/admin/logs`

## 10. API Routes (initial)
- `GET /api/health`
- `GET /api/projects`
- `GET /api/analytics/queries`
- `POST /api/integrations/yandex/connect`

## 11. Job Flows
1. **Operational sync**: enqueue by project+period → fetch chunked metrics → upsert snapshots → recompute daily aggregate.
2. **Historical backfill**: enqueue date windows → import chunks → mark progress and retries.
3. **Export job**: persist requested filters → background generation → save artifact path.

## 12. Implementation Plan
1. Foundation: monorepo, env validation, Docker, CI.
2. Data model: Prisma migrations, indexes, seed.
3. Integration SDK: OAuth/start/callback/token validation and host retrieval.
4. API: RBAC-protected workspace/project/analytics routes.
5. UI: dashboard + analytics tables/charts + filters and exports.
6. Jobs: sync/backfill/export workers with retry/backoff/idempotency keys.
7. Tests: unit, integration with mocked Yandex API, e2e flows.
8. Production hardening: Sentry, audit logs, quotas, backups, runbooks.

## Local Setup
```bash
cp .env.example .env
npm install
docker compose up -d postgres redis
npm run prisma:generate
npm run dev
```

## DevOps Notes
- Reverse proxy: put Nginx/Traefik in front and terminate TLS.
- Postgres backup: nightly `pg_dump` + weekly restore drill.
- Redis: persistence optional for queue durability (`appendonly yes`).
- Sentry: configure `SENTRY_DSN` and server/browser initialization.
