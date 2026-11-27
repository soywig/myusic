import { db } from "#lib/server/db/index.ts";
import { listen, user as users } from "#lib/server/db/schema.ts";
import { error } from "@sveltejs/kit";
import { desc, eq } from "drizzle-orm";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const { user: username } = params;

  const user = await db
    .select()
    .from(users)
    .where(eq(users.name, username))
    .then((result) => result[0]);

  if (!user) error(404, "User not found");

  const listens = await db
    .select()
    .from(listen)
    .where(eq(listen.userId, user.id))
    .orderBy(desc(listen.listenedAt))
    .limit(25);

  return { username: user.name, listens };
};
