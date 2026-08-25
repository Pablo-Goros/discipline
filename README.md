# Discipline

Discipline is a responsive, account-based habit and task app. Phase 1 provides a
Google-only sign-in, a required account timezone, account settings, secure
sign-out, permanent deletion, and a self-hosted PostgreSQL foundation.

## Local development

1. Install Node `24.19.0` and pnpm `10.30.0` (see `.nvmrc`).
2. Copy `.env.example` to `.env`, then replace every placeholder—especially
   `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
3. Start PostgreSQL with `docker compose up -d db`.
4. Run `pnpm install`, `pnpm db:migrate:dev`, and `pnpm dev`.

Configure the Google OAuth Web application's authorized redirect URI as:

```text
http://localhost:3000/api/auth/callback/google
```

Use the HTTPS production equivalent when deploying.

## Quality checks

```text
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

See [deployment notes](docs/deployment.md) before exposing the app publicly.
