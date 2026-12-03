import { user } from "#lib/server/db/auth.schema.ts";
import { db } from "#lib/server/db/index.ts";
import { listen } from "#lib/server/db/schema.ts";
import { mapListenToListenBrainz } from "#lib/server/listenbrainz/lb.ts";
import { and, desc, eq, gt, lt } from "drizzle-orm";
import type { RequestHandler } from "./$types";

const DEFAULT_LISTEN_COUNT = 25;
const MAX_LISTEN_COUNT = 1000;

function parseIntegerParameter(value: string): number | null {
  if (!/^-?\d+$/.test(value)) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isSafeInteger(parsedValue) ? parsedValue : null;
}

// called from GET when the request is malformed
function invalidRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export const GET: RequestHandler = async ({ params, url }) => {
  const userItem: { id: string; name: string } = await db
    .select({ id: user.id, name: user.username })
    .from(user)
    .where(eq(user.username, params.username))
    .limit(1)
    .then((userResult) => userResult[0] ?? null);

  if (!userItem) {
    return Response.json({ error: "User not found." }, { status: 404 });
  }

  const minTsParameter = url.searchParams.get("min_ts");
  const maxTsParameter = url.searchParams.get("max_ts");

  const minTs =
    minTsParameter === null ? null : parseIntegerParameter(minTsParameter);
  const maxTs =
    maxTsParameter === null ? null : parseIntegerParameter(maxTsParameter);

  if (
    (minTsParameter !== null && minTs === null) ||
    (maxTsParameter !== null && maxTs === null)
  ) {
    return invalidRequest("min_ts and max_ts must be integer Unix timestamps.");
  }

  if (
    (minTs !== null && !Number.isFinite(new Date(minTs * 1000).getTime())) ||
    (maxTs !== null && !Number.isFinite(new Date(maxTs * 1000).getTime()))
  ) {
    return invalidRequest("min_ts and max_ts must be valid Unix timestamps.");
  }

  const countParameter = url.searchParams.get("count");
  const requestedCount =
    countParameter === null
      ? DEFAULT_LISTEN_COUNT
      : parseIntegerParameter(countParameter);

  if (requestedCount === null || requestedCount < 0) {
    return invalidRequest("count must be a non-negative integer.");
  }

  const conditions = [eq(listen.userId, userItem.id)];
  if (minTs !== null) {
    conditions.push(gt(listen.listenedAt, new Date(minTs * 1000)));
  }
  if (maxTs !== null) {
    conditions.push(lt(listen.listenedAt, new Date(maxTs * 1000)));
  }

  const listens = await db
    .select()
    .from(listen)
    .where(and(...conditions))
    .orderBy(desc(listen.listenedAt))
    .limit(Math.min(requestedCount, MAX_LISTEN_COUNT));

  return Response.json({
    payload: {
      count: listens.length,
      user_id: userItem.name,
      listens: listens.map((listenItem) =>
        mapListenToListenBrainz(listenItem, userItem.name),
      ),
    },
  });
};