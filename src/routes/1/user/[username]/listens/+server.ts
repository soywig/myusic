import { getListenEntries, getUserByUsername } from "#lib/server/query-helpers.ts";
import { mapListenToListenBrainz } from "#lib/server/listenbrainz/lb.ts";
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
  const userItem = await getUserByUsername(params.username);

  if (!userItem) {
    return Response.json({ error: "User not found." }, { status: 404 });
  }

  const minTsParameter = url.searchParams.get("min_ts");
  const maxTsParameter = url.searchParams.get("max_ts");

  const minTs =
    minTsParameter === null ? null : parseIntegerParameter(minTsParameter);
  const maxTs =
    maxTsParameter === null ? null : parseIntegerParameter(maxTsParameter);

  if (minTs !== null && maxTs !== null) {
    return invalidRequest("min_ts and max_ts cannot be used together.");
  }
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

  const listens = await getListenEntries(
    userItem.id,
    [
      minTs === null ? undefined : new Date(minTs * 1000),
      maxTs === null ? undefined : new Date(maxTs * 1000),
    ],
    Math.min(requestedCount, MAX_LISTEN_COUNT),
  );

  return Response.json({
    payload: {
      count: listens.length,
      user_id: userItem.username,
      listens: listens.map(({ listen, track, album, artists }) =>
        mapListenToListenBrainz(
          listen,
          track,
          album,
          artists,
          userItem.username,
        ),
      ),
    },
  });
};