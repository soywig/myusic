import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "#lib/server/db/index.ts";
import { apiToken, user } from "#lib/server/db/schema.ts";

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

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const result = await db
    .select({ id: user.id, name: user.name })
    .from(apiToken)
    .innerJoin(user, eq(apiToken.userId, user.id))
    .where(eq(apiToken.tokenHash, tokenHash))
    .limit(1);

  return result[0] ?? null;
}
