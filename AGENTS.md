<!-- GSD:project-start source:PROJECT.md -->

## Project

**Discipline**

Discipline is a personal development web application for one user to manage habits and tasks from a PC or phone. It uses Supabase-managed PostgreSQL so activity and planning data synchronize between devices, replacing multiple separate tools with a workflow tailored to the user's daily practice.

**Core Value:** Make it fast and trustworthy to plan and act on today's habits and priority tasks from either device.

### Constraints

- **Database hosting**: Use Supabase-managed PostgreSQL in production; self-hosted database ownership is not required.
- **Audience**: Single user only — authentication and multi-user features are not MVP requirements.
- **Devices**: PC and phone web access must operate on synchronized data.
- **Performance**: Planning today's Must and Should tasks should take under two minutes; habit completion or undo should take under ten seconds.
- **Data integrity**: Habit completion is eligible only on or after creation, and at most once for each scheduled day.

<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->

## Technology Stack

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Node.js | 24.19 LTS | Development and application runtime | Current LTS line at research time; use its supported, predictable runtime rather than Node Current. Pin this in `.nvmrc`/container image. |
| Next.js | 16.2 LTS, at least `16.2.11` | Full-stack responsive web app | App Router gives route layouts and server rendering; Route Handlers provide a small same-origin JSON mutation/query API without maintaining a separate backend. Stay on the maintained 16.2 security-patch line, not the 16.3 preview. |
| React + React DOM | 19.2 | UI runtime | Version aligned with Next.js 16.2. Use Server Components for read-heavy pages and Client Components only for interactive forms, completion controls, and local UI state. |
| TypeScript | 5.9 | Application types | Strict TypeScript makes schedule, task-state, and daily-plan invariants visible at compile time. Enable `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`. |
| Tailwind CSS | 4.3 | Responsive styling and design tokens | Fast, CSS-first configuration and excellent mobile-first composition. It avoids building and maintaining a bespoke CSS architecture for a personal app. |
| shadcn/ui + Radix primitives | current compatible releases | Accessible controls and dialogs | Copy the small set of generated, locally owned components needed for the MVP (button, input, select, dialog, popover, calendar). This keeps control of UI code and avoids a heavy, opaque component suite. |

### Database

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| PostgreSQL | Supabase-supported release | Managed system of record | A relational database naturally models habits, tasks, schedule occurrences, and one-per-day daily plans. Transactions, foreign keys, `CHECK`s, and composite `UNIQUE` constraints make the PRD's integrity rules durable across simultaneous PC/phone requests. Use Supabase-managed PostgreSQL in production and the pinned Docker image for local development. |
| Prisma ORM + Prisma Client | 7.x | Typed data access and checked-in schema migrations | Prisma 7 is current GA. Its schema keeps application types and database mapping together, while Prisma Migrate provides reviewable migration history. Use Prisma for routine queries, with reviewed SQL migrations for constraints or indexes that the schema cannot express cleanly. |
| Prisma Migrate | 7.x | Development and production database migration workflow | Create migrations with `prisma migrate dev`; commit `prisma/schema.prisma` and the migration directory; run `prisma migrate deploy` against Supabase as the deployment migration step. Never use `migrate reset` against production data. |

### Infrastructure

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Docker Compose | Compose Specification / current Docker Engine | Repeatable app/proxy deployment | Run the application and optional Caddy proxy; PostgreSQL is hosted by Supabase. |
| Supabase | current managed platform | Production PostgreSQL hosting | Provides the shared production PostgreSQL database and managed operational boundary. Connect from Prisma with a server-side database connection string. |
| Caddy | 2.x current stable | Optional self-hosted app proxy | Use only when the Next.js application itself is deployed to an owned server; it is not part of the Supabase database boundary. |
| GitHub Actions (or host-local CI) | current hosted runner | Checks and image build | Run typecheck, unit tests, Playwright smoke tests, and migration validation on every change. It is CI only; it is not the data host. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `zod` | 4.x | Validate Route Handler inputs and share schemas with forms | Validate every mutation payload at the server boundary; do not trust client form validation. |
| `react-hook-form` | 7.x | Performant task/habit forms | Use for create/edit and daily-plan forms, with a Zod resolver. Keep simple completion buttons as direct actions. |
| `@tanstack/react-query` | 5.x | Client query cache, mutation state, and refetching | Use on interactive client views. Invalidate focused keys after successful mutations and refetch on window focus so the second device sees changes naturally. Do not duplicate data in another global state store. |
| `date-fns` | 4.x | Date display and pure calendar calculations | Use only after explicitly converting between the user's time zone and UTC. Represent schedule dates as `YYYY-MM-DD`/SQL `DATE`; never infer a day from a browser-local `Date` alone. |
| `lucide-react` | current compatible release | Habit and task icons | Provides the requested icon selection without shipping a custom icon system. Persist the chosen icon's stable string name, not SVG markup. |
| `vitest` + Testing Library | 4.x + current | Fast unit/component tests | Test recurrence expansion, eligibility, task-state transitions, and plan-limit logic. |
| Playwright | current compatible release | End-to-end browser checks | Cover phone-sized and desktop workflows plus the two-device synchronization acceptance case. |

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Full-stack framework | Next.js modular monolith | React + Vite plus a separate FastAPI/Express backend | A separate API, deployment, validation boundary, and authentication surface adds operational work without delivering MVP value. |
| Database | Supabase-managed PostgreSQL | SQLite | SQLite is excellent for one local device, but does not itself provide the required PC/phone synchronized backend. |
| Data access | Prisma 7 + SQL migrations | Drizzle ORM | Drizzle is viable, but Prisma's migration workflow and generated client are a clearer fit for this greenfield app. Do not mix ORMs. |
| API style | Next.js Route Handlers | tRPC / GraphQL | The app needs a small, same-origin internal API. Route Handlers plus Zod are simpler to debug, deploy, and later expose to a PWA if needed. |
| Synchronization | Request/response + React Query invalidation/refetch | WebSockets, CRDTs, or event sourcing | The PRD requires synchronization after normal requests, not live collaboration or offline conflict resolution. Add polling/websocket notifications only if real usage shows a need. |
| UI | Tailwind + selected shadcn components | Material UI or a paid component suite | A large design system would add weight and theming decisions to a highly focused personal app. |
| Authentication | No auth in MVP | Better Auth | Better Auth is self-hostable and supports PostgreSQL/Prisma, but it introduces user, session, and account schema expressly excluded by the PRD. Reconsider it only when the project adds a real access-control requirement. |
| Database hosting | Supabase managed service | Self-hosted PostgreSQL | Managed PostgreSQL removes database-server operations while preserving the existing Prisma/PostgreSQL model. |

## Explicit Non-Choices for the MVP

- Do not build native iOS/Android clients, a PWA offline queue, CRDT syncing, service-worker conflict resolution, or a second API service.
- Do not add Redis, Kafka, Elasticsearch, a message queue, a vector database, analytics SaaS, or AI services. None supports the core daily habit/task loop.
- Do not implement user accounts, social sign-in, role-based access, or Better Auth yet. Protect the single-user deployment at the network/reverse-proxy layer and revisit an application-level owner gate before making it publicly reachable.
- Do not use `postgres:latest`, unpinned npm ranges without a lockfile, or expose database credentials to browser code. Pin the tested local container/image digest and commit the package lockfile.

## Installation

# Scaffold with the currently patched Next.js 16.2 line and TypeScript

# Database, validation, and browser-test tooling

## Sources

- [Next.js blog and release guidance](https://nextjs.org/blog) — MEDIUM: Next.js 16.2 is stable; 16.3 was preview at research time; the July 2026 advisory identifies `16.2.11` as the patched active-LTS line.
- [Prisma 7 getting started](https://docs.prisma.io/docs/getting-started) and [Prisma Migrate commands](https://docs.prisma.io/docs/cli/migrate) — MEDIUM: Prisma 7 is GA and documents separate development and production migration commands.
- [Supabase database connections](https://supabase.com/docs/guides/database/connecting-to-postgres) and [Prisma integration](https://supabase.com/docs/guides/database/prisma) — HIGH: connection modes, dashboard credential location, and managed PostgreSQL integration guidance.
- [PostgreSQL 18.4 release notes](https://www.postgresql.org/docs/18/release-18-4.html) and [supported-version information](https://www.postgresql.org/docs/18/reference-server.html) — MEDIUM: PostgreSQL 18 is current and maintained; apply the then-current patch release.
- [TanStack Query mutation invalidation guide](https://tanstack.com/query/v5/docs/framework/react/guides/invalidations-from-mutations) — MEDIUM: mutation success is the appropriate point to invalidate/refetch related query keys.
- [Tailwind CSS 4.3 announcement](https://tailwindcss.com/blog) — MEDIUM: current Tailwind v4 release line and CSS-first configuration.
- [Better Auth database documentation](https://better-auth.com/docs/concepts/database) — MEDIUM: validates it is a self-hostable future option, not a reason to add login before it is required.
- [Node.js downloads](https://nodejs.org/en/download/current) — MEDIUM: Node 24 is the current LTS series at research time.

<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:

- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
