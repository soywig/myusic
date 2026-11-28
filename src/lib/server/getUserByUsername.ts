import { eq } from "drizzle-orm";
import { db } from "#lib/server/db/index.ts";
import { user } from "#lib/server/db/schema.ts";

export async function getUserByUsername(username: string) {
  return await db
    .select()
    .from(user)
    .where(eq(user.name, username))
    .then((result) => result[0]);
}
