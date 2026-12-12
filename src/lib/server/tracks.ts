import { eq, sql } from "drizzle-orm";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { album, artist, track, trackArtist } from "./db/schema.ts";

type Transaction = BaseSQLiteDatabase<"sync", any, any, any>;

export type Scrobble = {
  artist: string;
  artists?: string[];
  title: string;
  album?: string;
  durationMs?: number;
  isrc?: string;
  artUrl?: string;
};

const keyOf = (...p: string[]) =>
  JSON.stringify(p.map((s) => s.trim().toLowerCase().normalize("NFKC")));

export function getOrCreateTrack(
  transaction: Transaction,
  scrobble: Scrobble,
): number {
  // check if that track is in the db already
  const key = keyOf(scrobble.artist, scrobble.title, scrobble.album ?? "");
  const found = transaction
    .select()
    .from(track)
    .where(eq(track.key, key))
    .get();
  if (found) return found.id;

  // if it's not we continue

  // we must check that the artist(s) is/are in the db first
  // and insert them if they are not
  const names = scrobble.artists?.length ? scrobble.artists : [scrobble.artist];
  const artistIds = names.map(
    (name) =>
      transaction
        .insert(artist)
        .values({ key: keyOf(name), name })
        .onConflictDoUpdate({ target: artist.key, set: { key: keyOf(name) } })
        .returning()
        .get().id,
  );

  // album (not every scrobble has one)
  let albumId: number | null = null;
  if (scrobble.album) {
    albumId = transaction
      .insert(album)
      .values({
        key: keyOf(names[0], scrobble.album),
        title: scrobble.album,
        artistId: artistIds[0],
        artUrl: scrobble.artUrl,
      })
      .onConflictDoUpdate({
        target: album.key,
        set: { artUrl: sql`coalesce(art_url, excluded.art_url)` }, // don't lose covers
      })
      .returning()
      .get().id;
  }

  // the track itself
  const trackId = transaction
    .insert(track)
    .values({
      key,
      title: scrobble.title,
      artistCredit: scrobble.artist,
      albumId,
      durationMs: scrobble.durationMs,
      isrc: scrobble.isrc,
    })
    .returning()
    .get().id;

  // link track <-> artists
  for (const artistId of artistIds) {
    transaction
      .insert(trackArtist)
      .values({ trackId, artistId })
      .onConflictDoNothing()
      .run();
  }

  return trackId;
}
