# Deploying Discipline

Phase 1 runs three services with Docker Compose: the Next.js app, PostgreSQL,
and Caddy. Caddy is the only public-facing service. PostgreSQL has no host port
and is reachable only by the app on the Compose network.

## Before first deployment

1. Point the intended public domain to the host and allow inbound HTTP/HTTPS.
2. In Google Cloud, create an OAuth 2.0 **Web application** client. Add this
   exact redirect URI:

   ```text
   https://your-domain.example/api/auth/callback/google
   ```

3. Create a private `.env` from `.env.example`:
   - Set `BETTER_AUTH_URL` to the exact HTTPS public origin.
   - Set `DISCIPLINE_DOMAIN` to its hostname only.
   - Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.
   - Set unique PostgreSQL credentials and the Google client ID/secret.
   - Do not commit or copy this `.env` into an image.

4. Start the stack:

   ```text
   docker compose up -d --build
   docker compose logs -f app
   ```

   The app container runs `prisma migrate deploy` before starting Next.js, so
   only checked-in migrations are applied.

## Persistence proof

PostgreSQL data is stored in the named `postgres-data` volume, independently
from the application image and container. To prove application-container
replacement does not remove database data, create a disposable development
record, recreate **only** the app service, and verify the record remains:

```text
docker compose up -d --force-recreate app
docker compose exec db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

Never run `docker compose down --volumes` on a host whose data you intend to
keep: that explicitly removes the named database volume.

## Security boundary

- Keep `BETTER_AUTH_URL` and Google’s registered redirect URI identical.
- Caddy terminates HTTPS and the app trusts only its configured public origin.
- Better Auth uses database-backed session and rate-limit records; active
  sessions have a non-rolling 30-day maximum.
- Every future user-owned table must relate to `User` and derive its `userId`
  from `requireCurrentUser`, never from client input.
- Phase 1 promises durable local database persistence only. It does **not** add
  off-host backup, restore testing, or disaster-recovery claims.
