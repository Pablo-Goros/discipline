import { test as base, expect, type BrowserContext, type Page } from "@playwright/test";
import { randomUUID, createHmac } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../src/generated/prisma/client";

/** Test-only real sessions: never add an authentication bypass to the app. */
async function createTestAccount(context: BrowserContext, baseURL: string) {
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
  const email = `${id}@example.test`;
  const token = randomUUID();
  try {
    await db.user.create({
      data: {
        id,
        email,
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
        url: baseURL,
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
  } catch (error) {
    await db.user.deleteMany({ where: { id } });
    await db.$disconnect();
    throw error;
  }
  return {
    id,
    email,
    cleanup: async () => {
      try {
        await db.user.deleteMany({ where: { id } });
      } finally {
        await db.$disconnect();
      }
    },
  };
}

type OtherAccount = { id: string; email: string; context: BrowserContext; page: Page };
export const test = base.extend<{ accountId: string; otherAccount: OtherAccount }>({
  accountId: async ({ context, baseURL }, provide) => {
    const account = await createTestAccount(context, baseURL!);
    try {
      await provide(account.id);
    } finally {
      await account.cleanup();
    }
  },
  otherAccount: async ({ browser, baseURL }, provide) => {
    const context = await browser.newContext({ baseURL: baseURL! });
    const account = await createTestAccount(context, baseURL!);
    try {
      await provide({
        id: account.id,
        email: account.email,
        context,
        page: await context.newPage(),
      });
    } finally {
      await context.close();
      await account.cleanup();
    }
  },
  page: async ({ page, accountId }, provide) => {
    void accountId;
    await provide(page);
  },
});
export { expect };
