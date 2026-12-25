import { db } from "#lib/server/db/index.ts";
import { apikey, listen } from "#lib/server/db/schema.ts";
import { defaultTheme, type UserTheme } from "#lib/theme.ts";
import { BETTER_AUTH_SECRET, ORIGIN } from "$app/env/private";
import { getRequestEvent } from "$app/server";
import { apiKey } from "@better-auth/api-key";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { betterAuth } from "better-auth/minimal";
import { admin, username } from "better-auth/plugins";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { eq } from "drizzle-orm";
import { getGlobals } from "./global-settings";
import { randomColorChances } from "./random-colors";

const forbiddenUsernames = [
  "admin",
  "root",
  "support",
  "help",
  "system",
  "myusic",
  "myusicnet",
  "connect",
  "settings",
  "auth",
  "onboarding",
];

const defaultRandomTheme: () => UserTheme = () => {
  const randomIndex = Math.floor(Math.random() * randomColorChances.length);
  return {
    ...defaultTheme,
    colors: {
      ...defaultTheme.colors,
      primary: randomColorChances[randomIndex],
    },
  };
};

export const auth = betterAuth({
  baseURL: ORIGIN,
  trustedOrigins: [ORIGIN],
  secret: BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: { enabled: true },
  hooks: {
    before: createAuthMiddleware(async (context) => {
      if (context.path === "/sign-up/email" && !getGlobals().signUpsEnabled) {
        throw new APIError("FORBIDDEN");
      }
      if (
        context.path === "/sign-up/email" &&
        forbiddenUsernames.includes(context.body.username.toLowerCase())
      ) {
        throw new APIError("FORBIDDEN", {
          message: "This username is reserved.",
        });
      }
    }),
  },
  user: {
    additionalFields: {
      bio: { type: "string", required: true, defaultValue: "" },
      theme: {
        type: "string",
        required: false,
        defaultValue: () => JSON.stringify(defaultRandomTheme()),
      },
      pfpSource: { type: "string", required: true, defaultValue: "gravatar" },
      canFeelLucky: { type: "boolean", required: true, defaultValue: true },
    },
    changeEmail: {
      enabled: true,
      updateEmailWithoutVerification: true,
    },
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        await db.delete(listen).where(eq(listen.userId, user.id));
        await db.delete(apikey).where(eq(apikey.referenceId, user.id));
      },
    },
  },
  plugins: [
    admin(),
    username({
      usernameNormalization: (username) => username.toLowerCase(),
      displayUsername: false,
    }),
    apiKey({ rateLimit: { enabled: false } }),
    sveltekitCookies(getRequestEvent), // make sure this is the last plugin in the array
  ],
});

export type User = typeof auth.$Infer.Session.user;