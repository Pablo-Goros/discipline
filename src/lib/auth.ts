import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { getServerEnvironment } from "@/lib/env";
import { prisma } from "@/lib/prisma";

const { BETTER_AUTH_SECRET, BETTER_AUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } =
  getServerEnvironment();

const thirtyDaysInSeconds = 60 * 60 * 24 * 30;
const oneDayInSeconds = 60 * 60 * 24;

export const auth = betterAuth({
  appName: "Discipline",
  secret: BETTER_AUTH_SECRET,
  baseURL: BETTER_AUTH_URL,
  trustedOrigins: [BETTER_AUTH_URL],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  socialProviders: {
    google: {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
    },
  },
  session: {
    expiresIn: thirtyDaysInSeconds,
    updateAge: thirtyDaysInSeconds,
    disableSessionRefresh: true,
    freshAge: oneDayInSeconds,
  },
  user: {
    additionalFields: {
      timezone: {
        type: "string",
        required: false,
        input: false,
        returned: true,
      },
      timezoneConfirmedAt: {
        type: "date",
        required: false,
        input: false,
        returned: true,
      },
    },
    deleteUser: {
      enabled: true,
    },
  },
  account: {
    accountLinking: {
      disableImplicitLinking: true,
    },
  },
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    storage: "database",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/social": {
        window: 60,
        max: 10,
      },
    },
  },
  plugins: [nextCookies()],
});
