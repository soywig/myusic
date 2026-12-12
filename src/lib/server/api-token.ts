import { auth } from "#lib/server/auth.ts";
import { db } from "#lib/server/db/index.ts";
import { user } from "#lib/server/db/schema.ts";
import { eq } from "drizzle-orm";

export function getTokenFromRequest(request: Request) {
  const authorization = request.headers.get("Authorization");
  return authorization?.startsWith("Token ")
    ? authorization.slice("Token ".length)
    : null;
}

export async function getUserFromRequest(request: Request) {
  const token = getTokenFromRequest(request);

  if (!token) {
    return null;
  }

  const verification = await auth.api.verifyApiKey({ body: { key: token } });
  if (!verification.valid || !verification.key) {
    return null;
  }

  const result = await db
    .select({ id: user.id, name: user.username })
    .from(user)
    .where(eq(user.id, verification.key.referenceId))
    .limit(1);

  return result[0] ?? null;
}
