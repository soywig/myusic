import { db } from "../db/index.ts";
import { listen } from "../db/schema.ts";
import { getOrCreateTrack } from "../tracks.ts";
import type { Scrobble } from "#lib/scrobble.ts";
import {
  isRecord,
  mapListenBrainzToScrobble,
  parseListenBrainzSubmissionItem,
} from "#lib/listenbrainz.ts";
import { enrichTrack, resolveTrack } from "../metadata.ts";
import { getPlayingNow, setPlayingNow } from "../playing-now.ts";

function invalidRequest(error: string) {
  return Response.json({ code: 400, error }, { status: 400 });
}

export async function submitListenBrainzPayload(
  userId: string,
  body: unknown,
): Promise<Response> {
  if (!isRecord(body)) {
    return invalidRequest("Request body must be an object.");
  }

  const { listen_type: listenType, payload } = body;
  if (
    listenType !== "single" &&
    listenType !== "playing_now" &&
    listenType !== "import"
  ) {
    return invalidRequest(
      "listen_type must be single, playing_now, or import.",
    );
  }
  if (!Array.isArray(payload)) {
    return invalidRequest("payload must be an array.");
  }
  if (
    (listenType === "single" || listenType === "playing_now") &&
    payload.length !== 1
  ) {
    return invalidRequest(
      "payload must contain exactly one item for this listen_type.",
    );
  }
  if (payload.length === 0) {
    return invalidRequest("payload must contain at least one listen.");
  }

  if (listenType === "playing_now") {
    const rawItem = payload[0];
    if (isRecord(rawItem) && Object.hasOwn(rawItem, "listened_at")) {
      return invalidRequest("playing_now items must not include listened_at.");
    }
    const item = parseListenBrainzSubmissionItem(rawItem, false);
    if (!item) {
      return invalidRequest(
        "Each payload item must contain valid listen metadata.",
      );
    }

    const scrobble = mapListenBrainzToScrobble(item);
    const startedAt = Date.now();
    setPlayingNow(userId, { ...scrobble, startedAt });
    resolveTrack(scrobble)
      .then((enhanced) => {
        if (enhanced && getPlayingNow(userId)?.startedAt === startedAt) {
          setPlayingNow(userId, { ...enhanced, startedAt });
        }
      })
      .catch((error) => console.error("[Track Metadata Lookup Failed]", error));

    return Response.json({ status: "ok" });
  }

  const parsedItems: { listenedAt: Date; scrobble: Scrobble }[] = [];
  for (const rawItem of payload) {
    const item = parseListenBrainzSubmissionItem(rawItem, true);
    if (!item || item.listened_at === undefined) {
      return invalidRequest(
        "Each payload item must contain valid listen metadata and the required listened_at value.",
      );
    }
    parsedItems.push({
      listenedAt: new Date(item.listened_at * 1000),
      scrobble: mapListenBrainzToScrobble(item),
    });
  }

  const rows = db.transaction((transaction) =>
    parsedItems.map(({ listenedAt, scrobble }) => ({
      userId,
      trackId: getOrCreateTrack(transaction, scrobble),
      listenedAt,
    })),
  );
  for (let index = 0; index < rows.length; index += 100) {
    await db
      .insert(listen)
      .values(rows.slice(index, index + 100))
      .onConflictDoNothing();
  }

  const trackIds = [...new Set(rows.map((row) => row.trackId))];
  Promise.all(trackIds.map((trackId) => enrichTrack(trackId))).catch((error) =>
    console.error("[Track Metadata Lookup Failed]", error),
  );

  return Response.json({ status: "ok" });
}
