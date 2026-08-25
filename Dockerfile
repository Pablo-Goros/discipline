FROM node:24.19.0-alpine AS dependencies

WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
# Prisma's postinstall needs the schema, which is copied in the build stage.
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM dependencies AS build

COPY . .
# Generation and static compilation only require syntactically valid values;
# the runtime receives its real secrets from Compose or the deployment host.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
ENV BETTER_AUTH_SECRET=build-only-secret-that-is-at-least-thirty-two-characters
ENV BETTER_AUTH_URL=http://localhost:3000
ENV GOOGLE_CLIENT_ID=build-google-client-id
ENV GOOGLE_CLIENT_SECRET=build-google-client-secret
RUN pnpm db:generate \
  && pnpm build \
  && cp -r .next/static .next/standalone/.next/static

FROM node:24.19.0-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN corepack enable
COPY --from=build /app /app
RUN chmod +x /app/docker-entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/app/docker-entrypoint.sh"]
