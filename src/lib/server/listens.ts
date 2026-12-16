import type { Scrobble } from "#lib/scrobble.ts";
import { and, eq } from "drizzle-orm";
import { db } from "./db";
import { listen } from "./db/schema";
import { enrichTrack } from "./metadata";
import { getOrCreateTrack } from "./tracks";

export function saveTrackMetadata(scrobble: Scrobble) {
  return db.transaction((tx) => getOrCreateTrack(tx, scrobble));
}

export function saveListens(
  userId: string,
  items: { listenedAt: Date; scrobble: Scrobble }[],
) {
  const trackIds = db.transaction((tx) => {
    const ids: number[] = [];

    for (const { listenedAt, scrobble } of items) {
      const exists = tx
        .select({ id: listen.id })
        .from(listen)
        .where(
          and(eq(listen.userId, userId), eq(listen.listenedAt, listenedAt)),
        )
        .get();
      if (exists) continue;

      const trackId = getOrCreateTrack(tx, scrobble);
      tx.insert(listen).values({ userId, trackId, listenedAt }).run();
      ids.push(trackId);
    }

    return ids;
  });

  void enrichInBackground([...new Set(trackIds)]);

  return { imported: trackIds.length, skipped: items.length - trackIds.length };
}

async function enrichInBackground(trackIds: number[]) {
  for (const id of trackIds) {
    await enrichTrack(id).catch((error) =>
      console.error("[Track Metadata Lookup Failed]", id, error),
    );
  }
}
