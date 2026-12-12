import { auth } from "#lib/server/auth.ts";
import { building } from "$app/env";
import { sequence, type Handle } from "@sveltejs/kit/hooks";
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
