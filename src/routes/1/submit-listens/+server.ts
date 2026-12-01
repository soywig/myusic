import { getUserFromRequest } from "#lib/server/api-token.ts";
import { db } from "#lib/server/db/index.ts";
import { listen } from "#lib/server/db/schema.ts";
import { resolveTrack } from "#lib/server/enhanceTrackMetadata.ts";
import type {
  ListenBrainzSubmissionItem,
  TrackAdditionalInfo,
  TrackMetadata,
} from "#lib/server/listenbrainz-types.ts";
import { isRecord, mapListenBrainzToListen } from "#lib/server/listenbrainz.ts";
import { setPlayingNow } from "#lib/server/playing-now.ts";
import { and, eq } from "drizzle-orm";
import type { RequestHandler } from "./$types";

function invalidRequest(error: string) {
  return Response.json({ code: 400, error }, { status: 400 });
}

function parseTrackMetadata(metadata: unknown): TrackMetadata | null {
  if (!isRecord(metadata)) {
    return null;
  }

  const { artist_name, track_name } = metadata;
  if (
    typeof artist_name !== "string" ||
    artist_name.trim().length === 0 ||
    typeof track_name !== "string" ||
    track_name.trim().length === 0
  ) {
    return null;
  }

  return {
    artist_name,
    track_name,
    release_name:
      typeof metadata.release_name === "string"
        ? metadata.release_name
        : undefined,
    additional_info: isRecord(metadata.additional_info)
      ? (metadata.additional_info as TrackAdditionalInfo)
      : undefined,
  };
}

function parseListenItem(item: unknown): ListenBrainzSubmissionItem | null {
  if (!isRecord(item) || typeof item.listened_at !== "number") {
    return null;
  }

  const listenedAt = item.listened_at;
  if (
    !Number.isSafeInteger(listenedAt) ||
    !Number.isFinite(new Date(listenedAt * 1000).getTime())
  ) {
    return null;
  }

  const trackMetadata = parseTrackMetadata(item.track_metadata);
  if (!trackMetadata) {
    return null;
  }

  return {
    listened_at: listenedAt,
    track_metadata: trackMetadata,
  };
}

export const POST: RequestHandler = async ({ request }) => {
  const user = await getUserFromRequest(request);
  if (!user) {
    return Response.json(
      { code: 401, error: "A valid Authorization token is required." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidRequest("Request body must be valid JSON.");
  }

  if (!isRecord(body)) {
    return invalidRequest("Request body must be an object.");
  }

  const { listen_type, payload } = body;
  if (
    listen_type !== "single" &&
    listen_type !== "playing_now" &&
    listen_type !== "import"
  ) {
    return invalidRequest(
      "listen_type must be single, playing_now, or import.",
    );
  }

  if (!Array.isArray(payload)) {
    return invalidRequest("payload must be an array.");
  }

  if (
    (listen_type === "single" || listen_type === "playing_now") &&
    payload.length !== 1
  ) {
    return invalidRequest(
      "payload must contain exactly one item for this listen_type.",
    );
  }

  if (listen_type === "playing_now") {
    const item = payload[0];
    const trackMetadata = isRecord(item)
      ? parseTrackMetadata(item.track_metadata)
      : null;
    if (!isRecord(item) || !trackMetadata) {
      return invalidRequest(
        "Each payload item must contain valid listen metadata.",
      );
    }
    if (Object.hasOwn(item, "listened_at")) {
      return invalidRequest("playing_now items must not include listened_at.");
    }

    const started_at = Date.now();
    setPlayingNow(user.id, { ...trackMetadata, started_at });

    resolveTrack(trackMetadata)
      .then((enhanced) => {
        if (enhanced)
          setPlayingNow(user.id, {
            ...enhanced,
            started_at,
          });
      })
      .catch(console.error);

    return Response.json({ status: "ok" });
  }

  const items: ListenBrainzSubmissionItem[] = [];
  for (const payloadItem of payload) {
    const item = parseListenItem(payloadItem);
    if (!item) {
      return invalidRequest(
        "Each payload item must contain valid listen metadata and the required listened_at value.",
      );
    }
    items.push(item);
  }

  const rows = items.map((item) => mapListenBrainzToListen(item, user.id));
  const chunkSize = 100;
  for (let index = 0; index < rows.length; index += chunkSize) {
    await db
      .insert(listen)
      .values(rows.slice(index, index + chunkSize))
      .onConflictDoNothing();
  }

  if (listen_type === "single" || listen_type === "import") {
    for (const item of items) enrichListen(user.id, item);
  }

  return Response.json({ status: "ok" });
};

function enrichListen(userId: string, item: ListenBrainzSubmissionItem) {
  resolveTrack(item.track_metadata)
    .then((enhanced) => {
      if (!enhanced) return;
      return db
        .update(listen)
        .set({
          artistName: enhanced.artist_name,
          trackName: enhanced.track_name,
          releaseName: enhanced.release_name,
          additionalInfo: enhanced.additional_info,
        })
        .where(
          and(
            eq(listen.userId, userId),
            eq(listen.listenedAt, new Date(item.listened_at * 1000)),
            eq(listen.artistName, item.track_metadata.artist_name),
            eq(listen.trackName, item.track_metadata.track_name),
          ),
        );
    })
    .catch(console.error);
}