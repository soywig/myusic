import { auth } from "#lib/server/auth.ts";
import {
  getNewOnboardingCode,
  shouldOnboardingRun,
} from "#lib/server/onboarding.ts";
import { building } from "$app/env";
import { ORIGIN } from "$app/env/private";
import { sequence, type Handle, type ServerInit } from "@sveltejs/kit/hooks";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { db } from "./lib/server/db";

if (!building) {
  migrate(db, { migrationsFolder: "./drizzle" });
}

const handleLogging: Handle = async ({ event, resolve }) => {
  return await resolve(event);
};

const handleBetterAuth: Handle = async ({ event, resolve }) => {
  const session = await auth.api.getSession({ headers: event.request.headers });

  if (session) {
    event.locals.session = session.session;
    event.locals.user = session.user;
  }

  return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = sequence(handleLogging, handleBetterAuth);

export const init: ServerInit = async () => {
  if (shouldOnboardingRun()) {
    const { code, expiresAt } = getNewOnboardingCode();
    console.log(
      `Welcome to myusic! Go to ${ORIGIN} to set up this instance and create your admin account.`,
    );
    console.log(
      "You will need the following code:",
      code.toString().padStart(6, "0"),
    );
    console.log(
      "This code will expire at",
      new Date(expiresAt).toLocaleTimeString(),
    );
  }
};
