import { db } from "#lib/server/db/index.ts";
import { apikey, listen } from "#lib/server/db/schema.ts";
import { BETTER_AUTH_SECRET, ORIGIN } from "$app/env/private";
import { getRequestEvent } from "$app/server";
import { apiKey } from "@better-auth/api-key";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth/minimal";
import { username } from "better-auth/plugins";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { eq } from "drizzle-orm";

export const auth = betterAuth({
  baseURL: ORIGIN,
  trustedOrigins: [ORIGIN],
  secret: BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      bio: { type: "string", required: true, defaultValue: "" },
      theme: { type: "string", required: true, defaultValue: "" },
      pfpSource: { type: "string", required: true, defaultValue: "gravatar" },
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
    username({
      usernameNormalization: (username) => username.toLowerCase(),
      displayUsername: false,
    }),
    apiKey({ rateLimit: { enabled: false } }),
    sveltekitCookies(getRequestEvent), // make sure this is the last plugin in the array
  ],
});

export type User = typeof auth.$Infer.Session.user;