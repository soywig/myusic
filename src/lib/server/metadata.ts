import { asc, eq, sql } from "drizzle-orm";
import { db } from "./db/index.ts";
import { album, artist, track, trackArtist } from "./db/schema.ts";
import { normalizeKey } from "./tracks.ts";
import type { Scrobble } from "#lib/scrobble.ts";
import { findCoverArt } from "./musicbrainz/artwork.ts";
import { findRecording, findReleaseGroupMbid } from "./musicbrainz/search.ts";
import type { MbRecording } from "./musicbrainz/types.ts";

const LOOKUP_RETRY_MS = 1000 * 60 * 60 * 24;
const inFlightLookups = new Map<string, Promise<Scrobble | null>>();

export async function resolveTrack(scrobble: Scrobble): Promise<Scrobble | null> {
  const key =
    scrobble.isrc?.trim() ||
    `${scrobble.artist}|${scrobble.title}|${scrobble.album ?? ""}`;
  const pending = inFlightLookups.get(key);
  if (pending) return pending;

  const lookup = enhanceScrobble(scrobble);
  inFlightLookups.set(key, lookup);
  try {
    return await lookup;
  } finally {
    if (inFlightLookups.get(key) === lookup) inFlightLookups.delete(key);
  }
}

export async function enrichTrack(trackId: number): Promise<void> {
  const [row] = await db
    .select({ track, album })
    .from(track)
    .leftJoin(album, eq(track.albumId, album.id))
    .where(eq(track.id, trackId))
    .limit(1);
  if (!row) return;

  if (
    row.track.checkedAt &&
    Date.now() - row.track.checkedAt.getTime() < LOOKUP_RETRY_MS
  ) {
    return;
  }

  const artistRows = await db
    .select({ artist })
    .from(trackArtist)
    .innerJoin(artist, eq(trackArtist.artistId, artist.id))
    .where(eq(trackArtist.trackId, trackId))
    .orderBy(asc(trackArtist.position));
  const artUrl = row.album?.artUrl ?? row.track.artUrl;
  const scrobble: Scrobble = {
    artist: row.track.artistCredit,
    artists: artistRows.map(({ artist: artistItem }) => artistItem.name),
    artistMbids: artistRows.map(
      ({ artist: artistItem }) => artistItem.mbid ?? undefined,
    ),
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
  const primaryArtistName = scrobble.artists?.[0] ?? scrobble.artist;
  const primaryArtist =
    artistRows.find(
      ({ artist: artistItem }) =>
        normalizeKey(artistItem.name) === normalizeKey(primaryArtistName),
    ) ?? artistRows[0];
  const enhanced = await resolveTrack(scrobble);
  const checkedAt = new Date();
  await db
    .update(track)
    .set({
      ...(enhanced?.durationMs === undefined
        ? {}
        : { durationMs: enhanced.durationMs }),
      ...(enhanced?.isrc === undefined ? {} : { isrc: enhanced.isrc }),
      ...(enhanced?.recordingMbid === undefined
        ? {}
        : { recordingMbid: enhanced.recordingMbid }),
      ...(enhanced?.artUrl && !row.track.artUrl
        ? { artUrl: enhanced.artUrl }
        : {}),
      checkedAt,
    })
    .where(eq(track.id, trackId));

  let resolvedAlbum = row.album;
  if (!resolvedAlbum && enhanced?.album && primaryArtist) {
    const albumRows = await db
      .insert(album)
      .values({
        key: normalizeKey(primaryArtist.artist.name, enhanced.album),
        title: enhanced.album,
        artistId: primaryArtist.artist.id,
        artUrl: enhanced.artUrl,
        releaseMbid: enhanced.releaseMbid,
        releaseGroupMbid: enhanced.releaseGroupMbid,
      })
      .onConflictDoUpdate({
        target: album.key,
        set: {
          artUrl: sql`coalesce(${album.artUrl}, excluded.art_url)`,
          releaseMbid: sql`coalesce(${album.releaseMbid}, excluded.release_mbid)`,
          releaseGroupMbid: sql`coalesce(${album.releaseGroupMbid}, excluded.release_group_mbid)`,
        },
      })
      .returning();
    resolvedAlbum = albumRows[0] ?? null;
    if (resolvedAlbum && enhanced) {
      await db
        .update(track)
        .set({ albumId: resolvedAlbum.id })
        .where(eq(track.id, trackId));
    }
  }

  if (resolvedAlbum) {
    await db
      .update(album)
      .set({
        ...(enhanced?.artUrl === undefined ? {} : { artUrl: enhanced.artUrl }),
        ...(enhanced?.releaseMbid === undefined
          ? {}
          : { releaseMbid: enhanced.releaseMbid }),
        ...(enhanced?.releaseGroupMbid === undefined
          ? {}
          : { releaseGroupMbid: enhanced.releaseGroupMbid }),
      })
      .where(eq(album.id, resolvedAlbum.id));
  }

  if (enhanced?.artistMbids) {
    for (const [index, artistItem] of artistRows.entries()) {
      const mbid = enhanced.artistMbids[index];
      if (mbid && !artistItem.artist.mbid) {
        await db
          .update(artist)
          .set({ mbid })
          .where(eq(artist.id, artistItem.artist.id));
      }
    }
  }
}

async function enhanceScrobble(scrobble: Scrobble): Promise<Scrobble | null> {
  const artUrl = await findCoverArt(scrobble);
  if (artUrl) return { ...scrobble, artUrl };

  const recording = await findRecording(scrobble);
  if (recording) return fromRecording(scrobble, recording);

  const releaseGroupMbid = await findReleaseGroupMbid(scrobble);
  if (!releaseGroupMbid) return null;
  const enhanced = { ...scrobble, releaseGroupMbid };
  const fallbackArtUrl = await findCoverArt(enhanced);
  return fallbackArtUrl ? { ...enhanced, artUrl: fallbackArtUrl } : enhanced;
}

async function fromRecording(
  scrobble: Scrobble,
  recording: MbRecording,
): Promise<Scrobble> {
  const releases = rankReleases(recording, scrobble.album);
  const release = releases[0];
  const credits = recording["artist-credit"] ?? [];
  const artistNames = scrobble.artists?.length
    ? scrobble.artists
    : [scrobble.artist];
  const artistMbids = artistNames.map((name, index) => {
    const submittedMbid = scrobble.artistMbids?.[index];
    if (submittedMbid) return submittedMbid;
    return credits.find((credit) => {
      const creditedName = credit.name ?? credit.artist?.name;
      return creditedName && normalizeKey(creditedName) === normalizeKey(name);
    })?.artist?.id;
  });
  const enhanced: Scrobble = {
    ...scrobble,
    ...(artistMbids ? { artistMbids } : {}),
    recordingMbid: scrobble.recordingMbid ?? recording.id,
    ...(scrobble.releaseGroupMbid || release?.["release-group"]?.id
      ? {
          releaseGroupMbid:
            scrobble.releaseGroupMbid ?? release?.["release-group"]?.id,
        }
      : {}),
    ...(scrobble.releaseMbid || release?.id
      ? { releaseMbid: scrobble.releaseMbid ?? release?.id }
      : {}),
    ...(scrobble.album || release?.title
      ? { album: scrobble.album ?? release?.title }
      : {}),
  };
  const artUrl = await findCoverArt(
    enhanced,
    releases.map((releaseItem) => releaseItem.id),
  );
  return artUrl ? { ...enhanced, artUrl } : enhanced;
}

function rankReleases(recording: MbRecording, albumTitle?: string) {
  const releases = recording.releases ?? [];
  return [
    ...new Set([
      ...releases.filter((release) => release.title === albumTitle),
      ...releases.filter((release) => release.status === "Official"),
      ...releases,
    ]),
  ];
}
