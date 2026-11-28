import { db } from "#lib/server/db/index.ts";
import { listen } from "#lib/server/db/schema.ts";
import { getUserByUsername } from "#lib/server/getUserByUsername.ts";
import { error } from "@sveltejs/kit";
import { desc, eq } from "drizzle-orm";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const { user: username } = params;

  const user = await getUserByUsername(username);

  if (!user) error(404, "User not found");

  const listens = await db
    .select()
    .from(listen)
    .where(eq(listen.userId, user.id))
    .orderBy(desc(listen.listenedAt))
    .limit(25);

  return { username: user.name, listens };
};
