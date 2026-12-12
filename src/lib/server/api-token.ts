import { auth } from "#lib/server/auth.ts";
import { db } from "#lib/server/db/index.ts";
import { apikey, user } from "#lib/server/db/schema.ts";
import { and, eq, isNull, or } from "drizzle-orm";

export function formatUserAgentName(userAgent: string) {
  const products = userAgent
    .replace(/\([^)]*\)/g, " ")
    .matchAll(/(?:^|\s)([^/\s]+)\/([^\s/]+)/g);
  let mostSpecificProduct: { name: string; version: string; precision: number } | null =
    null;

  for (const [, name, version] of products) {
    const precision = version.match(/\d+/g)?.length ?? 0;
    if (!mostSpecificProduct || precision >= mostSpecificProduct.precision) {
      mostSpecificProduct = { name, version, precision };
    }
  }

  return mostSpecificProduct
    ? `${mostSpecificProduct.name} (${mostSpecificProduct.version})`
    : userAgent.trim();
}

export function getTokenFromRequest(request: Request) {
  const authorization = request.headers.get("Authorization");
  return authorization?.startsWith("Token ")
    ? authorization.slice("Token ".length)
    : null;
}

export async function getUserFromRequest(
  request: Request,
  userAgent?: string | null,
) {
  const token = getTokenFromRequest(request);

  if (!token) {
    return null;
  }

  const verification = await auth.api.verifyApiKey({ body: { key: token } });
  if (!verification.valid || !verification.key) {
    return null;
  }

  if (!verification.key.name && userAgent?.trim()) {
    await db
      .update(apikey)
      .set({ name: formatUserAgentName(userAgent) })
      .where(
        and(
          eq(apikey.id, verification.key.id),
          or(isNull(apikey.name), eq(apikey.name, "")),
        ),
      );
  }

  const result = await db
    .select({ id: user.id, name: user.username })
    .from(user)
    .where(eq(user.id, verification.key.referenceId))
    .limit(1);

  return result[0] ?? null;
}
