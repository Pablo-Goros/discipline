import { test as base, expect } from "@playwright/test";
import { randomUUID, createHmac } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../src/generated/prisma/client";

/** Test-only real sessions: never add an authentication bypass to the app. */
export const test = base.extend<{ accountId: string }>({
  accountId: async ({ context, baseURL }, provide) => {
    const connectionString = process.env.E2E_DATABASE_URL;
    if (!connectionString)
      throw new Error("Set E2E_DATABASE_URL to an isolated PostgreSQL test database.");
    const databaseUrl = new URL(connectionString);
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(databaseUrl.hostname) ||
      !databaseUrl.pathname.includes("test")
    )
      throw new Error("E2E_DATABASE_URL must name an isolated local test database.");
    const secret = process.env.BETTER_AUTH_SECRET;
    if (!secret) throw new Error("Set BETTER_AUTH_SECRET to the test server's secret.");
    const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
    const id = randomUUID();
    const token = randomUUID();
    await db.user.create({
      data: {
        id,
        email: `${id}@example.test`,
        name: "Training tester",
        timezone: "America/Argentina/Buenos_Aires",
        timezoneConfirmedAt: new Date(),
      },
    });
    await db.session.create({
      data: {
        id: randomUUID(),
        token,
        userId: id,
        expiresAt: new Date(Date.now() + 3600000),
      },
    });
    const signature = createHmac("sha256", secret).update(token).digest("base64");
    await context.addCookies([
      {
        name: "better-auth.session_token",
        value: `${token}.${signature}`,
        url: baseURL!,
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
    try {
      await provide(id);
    } finally {
      await db.user.delete({ where: { id } });
      await db.$disconnect();
    }
  },
  page: async ({ page, accountId }, provide) => {
    void accountId;
    await provide(page);
  },
});
export { expect };
