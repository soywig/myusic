import { user as users } from "#lib/server/db/auth.schema.ts";
import { db } from "#lib/server/db/index.ts";
import { sql } from "drizzle-orm";

export const GET = async () => {
  const user = await db
    .select({ username: users.username })
    .from(users)
    .orderBy(sql`random()`)
    .limit(1);

  if (!user[0]) {
    return new Response("No profiles found", { status: 404 });
  }

  return new Response(`/${encodeURIComponent(user[0].username)}`);
};
