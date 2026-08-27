# Deploying Discipline

Production uses Supabase-managed PostgreSQL. The application connects to it
through Prisma using a server-side `DATABASE_URL`. The Compose file contains
the optional app/proxy services only; it does not run a local database.

## Get the Supabase database credential

1. Open the existing project in the Supabase Dashboard.
2. Click **Connect** at the top of the project page.
3. Copy the **Session pooler** connection string, which uses port `5432`.
   This is the most broadly compatible option for the current persistent
   Node.js/Prisma application and for IPv4-only networks.
4. Replace the password placeholder in the copied URI with the database
   password chosen when the Supabase project was created. If it is unknown,
   reset the database password from the project's database settings.
5. Save the completed URI as the application host's secret `DATABASE_URL`.

The value has this general shape; use the exact host, user, and options shown
by the dashboard:

```text
postgresql://postgres.PROJECT_REF:DATABASE_PASSWORD@REGION.pooler.supabase.com:5432/postgres
```

The current application uses Supabase only as PostgreSQL. It does **not** need
the Supabase project URL, anon/publishable key, secret/service-role key, or
Supabase Auth credentials. Do not expose `DATABASE_URL` to browser code or
commit it to Git.

Supabase also offers direct and transaction-pooler connections. A direct
connection is appropriate for migrations when the environment supports IPv6.
A transaction pooler is appropriate for a serverless application host. If the
application will be deployed serverlessly, configure separate runtime and
migration connection handling before switching away from Session pooler mode.

## Initialize the production schema

Set `DATABASE_URL` to the Supabase connection string in a private environment
or deployment secret store, then apply only the checked-in migrations:

```text
pnpm db:migrate:deploy
```

Do not run `prisma migrate reset` against the Supabase production database.

## Configure the application host

Set these server-side environment variables on the application host:

- `DATABASE_URL`: the Supabase PostgreSQL connection string.
- `BETTER_AUTH_URL`: the exact public HTTPS origin.
- `BETTER_AUTH_SECRET`: a unique secret with at least 32 random characters.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: the Google OAuth Web client.

Register this Google OAuth redirect URI, replacing the example host:

```text
https://your-domain.example/api/auth/callback/google
```

Keep `BETTER_AUTH_URL` and Google's registered redirect origin consistent.
Better Auth stores accounts, sessions, verification records, and rate limits
in the same Supabase PostgreSQL database.

## Local development

Copy `.env.example` to `.env`, put the Supabase connection string in
`DATABASE_URL`, then run:

```text
pnpm install
pnpm dev
```

Use a separate Supabase project for development if you want to isolate test
records and schema experiments from production. Local development no longer
requires Docker PostgreSQL.

## Recovery boundary

Database retention, backups, and point-in-time recovery depend on the selected
Supabase plan. Discipline does not currently add a separate backup or restore
automation layer.
