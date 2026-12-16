import { eq, sql } from "drizzle-orm";
import { db } from "./db/index.ts";
import {
  album,
  artist,
  track,
  trackArtist,
  type Album,
  type Artist,
  type Track,
} from "./db/schema.ts";
import type { Scrobble } from "#lib/scrobble.ts";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const normalizeKey = (...p: string[]) =>
  JSON.stringify(p.map((s) => s.trim().toLowerCase().normalize("NFKC")));

export type TrackScrobble = {
  track: Track;
  album: Album | null;
  artists: Artist[];
  scrobble: Scrobble;
};

export async function getTrackScrobble(
  trackId: number,
): Promise<TrackScrobble | null> {
  const [row] = await db
    .select({ track, album })
    .from(track)
    .leftJoin(album, eq(track.albumId, album.id))
    .where(eq(track.id, trackId))
    .limit(1);
  if (!row) return null;

  const artistRows = await db
    .select({ artist })
    .from(trackArtist)
    .innerJoin(artist, eq(trackArtist.artistId, artist.id))
    .where(eq(trackArtist.trackId, trackId))
    .orderBy(trackArtist.position);
  const artists = artistRows.map(({ artist: item }) => item);
  const artistMbids = artists.flatMap((item) =>
    item.mbid ? [item.mbid] : [],
  );
  const artUrl = row.album?.artUrl ?? row.track.artUrl;
  const scrobble: Scrobble = {
    artist: row.track.artistCredit,
    artists: artists.map((item) => item.name),
    ...(artistMbids.length === artists.length && artistMbids.length > 0
      ? { artistMbids }
      : {}),
    title: row.track.title,
    ...(row.album ? { album: row.album.title } : {}),
    ...(row.track.durationMs === null
      ? {}
      : { durationMs: row.track.durationMs }),
    ...(row.track.isrc ? { isrc: row.track.isrc } : {}),
    ...(artUrl ? { artUrl } : {}),
    ...(row.album?.releaseMbid
      ? { releaseMbid: row.album.releaseMbid }
      : {}),
    ...(row.album?.releaseGroupMbid
      ? { releaseGroupMbid: row.album.releaseGroupMbid }
      : {}),
    ...(row.track.recordingMbid
      ? { recordingMbid: row.track.recordingMbid }
      : {}),
  };

  return { track: row.track, album: row.album, artists, scrobble };
}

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
