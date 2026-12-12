import { eq, sql } from "drizzle-orm";
import { album, artist, track, trackArtist } from "./db/schema.ts";
import type { db } from "./db/index.ts";
import type { Scrobble } from "#lib/scrobble.ts";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const normalizeKey = (...p: string[]) =>
  JSON.stringify(p.map((s) => s.trim().toLowerCase().normalize("NFKC")));

export function getOrCreateTrack(
  transaction: Transaction,
  scrobble: Scrobble,
): number {
  const key = normalizeKey(scrobble.artist, scrobble.title, scrobble.album ?? "");
  const names = scrobble.artists?.length ? scrobble.artists : [scrobble.artist];
  const artistIds = names.map((name, index) => {
    const mbid = scrobble.artistMbids?.[index] ?? null;
    return (
      transaction
        .insert(artist)
        .values({ key: normalizeKey(name), name, mbid })
        .onConflictDoUpdate({
          target: artist.key,
          set: { mbid: sql`coalesce(${artist.mbid}, excluded.mbid)` },
        })
        .returning()
        .get().id
    );
  });

  let albumId: number | null = null;
  if (scrobble.album) {
    albumId = transaction
      .insert(album)
      .values({
        key: normalizeKey(names[0], scrobble.album),
        title: scrobble.album,
        artistId: artistIds[0],
        artUrl: scrobble.artUrl,
        releaseMbid: scrobble.releaseMbid,
        releaseGroupMbid: scrobble.releaseGroupMbid,
      })
      .onConflictDoUpdate({
        target: album.key,
        set: {
          artUrl: sql`coalesce(${album.artUrl}, excluded.art_url)`,
          releaseMbid: sql`coalesce(${album.releaseMbid}, excluded.release_mbid)`,
          releaseGroupMbid: sql`coalesce(${album.releaseGroupMbid}, excluded.release_group_mbid)`,
        },
      })
      .returning()
      .get().id;
  }

  const existingTrack = transaction
    .select()
    .from(track)
    .where(eq(track.key, key))
    .get();
  const trackId = existingTrack
    ? existingTrack.id
    : transaction
        .insert(track)
        .values({
          key,
          title: scrobble.title,
          artistCredit: scrobble.artist,
          albumId,
          durationMs: scrobble.durationMs,
          isrc: scrobble.isrc,
          recordingMbid: scrobble.recordingMbid,
          artUrl: scrobble.artUrl,
        })
        .returning()
        .get().id;

  if (existingTrack) {
    const updates = {
      ...(existingTrack.albumId === null && albumId !== null
        ? { albumId }
        : {}),
      ...(existingTrack.durationMs === null && scrobble.durationMs !== undefined
        ? { durationMs: scrobble.durationMs }
        : {}),
      ...(existingTrack.isrc === null && scrobble.isrc
        ? { isrc: scrobble.isrc }
        : {}),
      ...(existingTrack.recordingMbid === null && scrobble.recordingMbid
        ? { recordingMbid: scrobble.recordingMbid }
        : {}),
      ...(existingTrack.artUrl === null && scrobble.artUrl
        ? { artUrl: scrobble.artUrl }
        : {}),
    };
    if (Object.keys(updates).length > 0) {
      transaction
        .update(track)
        .set(updates)
        .where(eq(track.id, existingTrack.id))
        .run();
    }
  }

  if (!existingTrack) {
    for (const [position, artistId] of artistIds.entries()) {
      transaction
        .insert(trackArtist)
        .values({ trackId, artistId, position })
        .onConflictDoNothing()
        .run();
    }
  }

  return trackId;
}
