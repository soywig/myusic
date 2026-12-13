import type { ListenHistoryItem } from "#lib/listen-history.ts";
import { mapListenEntry } from "#lib/server/listen-history.ts";
import {
  getListenEntries,
  getUserByUsername,
} from "#lib/server/query-helpers.ts";
import type { RequestHandler } from "./$types";

const DEFAULT_LISTEN_COUNT = 20;
const MAX_LISTEN_COUNT = 1000;

function parseIntegerParameter(value: string): number | null {
  if (!/^-?\d+$/.test(value)) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isSafeInteger(parsedValue) ? parsedValue : null;
}

function invalidRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export const GET: RequestHandler = async ({ params, url }) => {
  const user = await getUserByUsername(params.username);
  if (!user) {
    return Response.json({ error: "User not found." }, { status: 404 });
  }

  const maxTsParameter = url.searchParams.get("max_ts");
  const maxTs =
    maxTsParameter === null ? null : parseIntegerParameter(maxTsParameter);
  if (maxTsParameter !== null && maxTs === null) {
    return invalidRequest("max_ts must be an integer Unix timestamp.");
  }
  if (
    maxTs !== null &&
    !Number.isFinite(new Date(maxTs * 1000).getTime())
  ) {
    return invalidRequest("max_ts must be a valid Unix timestamp.");
  }

  const countParameter = url.searchParams.get("count");
  const requestedCount =
    countParameter === null
      ? DEFAULT_LISTEN_COUNT
      : parseIntegerParameter(countParameter);
  if (requestedCount === null || requestedCount < 0) {
    return invalidRequest("count must be a non-negative integer.");
  }

  const listens = await getListenEntries(
    user.id,
    [undefined, maxTs === null ? undefined : new Date(maxTs * 1000)],
    Math.min(requestedCount, MAX_LISTEN_COUNT),
  );

  return Response.json({
    count: listens.length,
    listens: listens.map(mapListenEntry),
  });
};
