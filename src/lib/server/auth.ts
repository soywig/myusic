import { db } from "#lib/server/db/index.ts";
import { BETTER_AUTH_SECRET, ORIGIN } from "$app/env/private";
import { getRequestEvent } from "$app/server";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth/minimal";
import { username } from "better-auth/plugins";
import { sveltekitCookies } from "better-auth/svelte-kit";

export const auth = betterAuth({
  baseURL: ORIGIN,
  secret: BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      bio: { type: "string", required: true, defaultValue: "" },
    },
  },
  plugins: [
    username({
      usernameNormalization: (username) => username.toLowerCase(),
      displayUsername: false,
    }),
    sveltekitCookies(getRequestEvent), // make sure this is the last plugin in the array
  ],
});
