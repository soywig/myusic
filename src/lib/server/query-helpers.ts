import { db } from "#lib/server/db/index.ts";
import {
  album,
  artist,
  listen,
  lovedTracks,
  obsession,
  track,
  trackArtist,
  user,
  type Album,
  type Artist,
  type Listen,
  type Track,
} from "#lib/server/db/schema.ts";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  inArray,
  lt,
  sql,
  type SQL,
} from "drizzle-orm";
import type { User } from "./auth";

export type ListenWithTrack = {
  listen: Listen;
  track: Track;
  album: Album | null;
  artists: Artist[];
};

export type TrackSummary = { track: Track; album: Album | null };
export type AlbumSummary = { album: Album; artist: Artist };

function getListenConditions(
  userId: string,
  period?: [Date | undefined, Date | undefined],
): SQL[] {
  const conditions = [eq(listen.userId, userId)];

  if (period?.[0]) {
    conditions.push(gt(listen.listenedAt, period[0]));
  }
  if (period?.[1]) {
    conditions.push(lt(listen.listenedAt, period[1]));
  }

  return conditions;
}

export async function getUserByUsername(username: string) {
  return await db
    .select()
    .from(user)
    .where(eq(user.username, username))
    .then((result) => result[0]);
}

export async function getUserIfAuthorized(
  username: string | null | undefined,
  locals: App.Locals,
): Promise<User | Response> {
  const requestedUser = username && (await getUserByUsername(username));
  if (!requestedUser) {
    return new Response("User not found", { status: 404 });
  }
  if (!locals.user?.id) {
    return Response.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }
  if (requestedUser.id !== locals.user.id) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }
  return requestedUser;
}

export async function getListenEntries(
  userId: string,
  period?: [Date | undefined, Date | undefined],
  limit?: number,
): Promise<ListenWithTrack[]> {
  const query = db
    .select({ listen, track, album })
    .from(listen)
    .innerJoin(track, eq(listen.trackId, track.id))
    .leftJoin(album, eq(track.albumId, album.id))
    .where(and(...getListenConditions(userId, period)))
    .orderBy(desc(listen.listenedAt));
  const rows = await (limit === undefined ? query : query.limit(limit));
  if (rows.length === 0) return [];

  const trackIds = [...new Set(rows.map(({ track: trackItem }) => trackItem.id))];
  const artistRows = await db
    .select({ trackId: trackArtist.trackId, artist })
    .from(trackArtist)
    .innerJoin(artist, eq(trackArtist.artistId, artist.id))
    .where(inArray(trackArtist.trackId, trackIds))
    .orderBy(asc(trackArtist.position));
  const artistsByTrack = new Map<number, Artist[]>();
  for (const row of artistRows) {
    const trackArtists = artistsByTrack.get(row.trackId) ?? [];
    trackArtists.push(row.artist);
    artistsByTrack.set(row.trackId, trackArtists);
  }

  return rows.map(({ listen: listenItem, track: trackItem, album: albumItem }) => ({
    listen: listenItem,
    track: trackItem,
    album: albumItem,
    artists: artistsByTrack.get(trackItem.id) ?? [],
  }));
}

export async function getListensByUser(
  user: User,
  period?: [Date | undefined, Date | undefined],
): Promise<ListenWithTrack[]> {
  return getListenEntries(user.id, period);
}

export async function getTopTracksByUser(
  user: User,
  limit?: number,
  period?: [Date | undefined, Date | undefined],
): Promise<Map<TrackSummary, number>> {
  const query = db
    .select({ track, album, listenCount: count() })
    .from(listen)
    .innerJoin(track, eq(listen.trackId, track.id))
    .leftJoin(album, eq(track.albumId, album.id))
    .where(and(...getListenConditions(user.id, period)))
    .groupBy(track.id, album.id)
    .orderBy(desc(count()));
  const rows = await (limit === undefined ? query : query.limit(limit));

  return new Map(
    rows.map(({ track: trackItem, album: albumItem, listenCount }) => [
      { track: trackItem, album: albumItem },
      listenCount,
    ]),
  );
}

export async function getTopArtistsByUser(
  user: User,
  limit?: number,
  period?: [Date | undefined, Date | undefined],
): Promise<Map<Artist, number>> {
  const query = db
    .select({ artist, listenCount: count() })
    .from(listen)
    .innerJoin(trackArtist, eq(listen.trackId, trackArtist.trackId))
    .innerJoin(artist, eq(trackArtist.artistId, artist.id))
    .where(and(...getListenConditions(user.id, period)))
    .groupBy(artist.id)
    .orderBy(desc(count()));
  const rows = await (limit === undefined ? query : query.limit(limit));
  return new Map(rows.map(({ artist: artistItem, listenCount }) => [artistItem, listenCount]));
}

export async function getTopAlbumsByUser(
  user: User,
  limit?: number,
  period?: [Date | undefined, Date | undefined],
): Promise<Map<AlbumSummary, number>> {
  const query = db
    .select({ album, artist, listenCount: count() })
    .from(listen)
    .innerJoin(track, eq(listen.trackId, track.id))
    .innerJoin(album, eq(track.albumId, album.id))
    .innerJoin(artist, eq(album.artistId, artist.id))
    .where(and(...getListenConditions(user.id, period)))
    .groupBy(album.id, artist.id)
    .orderBy(desc(count()));
  const rows = await (limit === undefined ? query : query.limit(limit));
  return new Map(
    rows.map(({ album: albumItem, artist: artistItem, listenCount }) => [
      { album: albumItem, artist: artistItem },
      listenCount,
    ]),
  );
}

export function getRecentListens(userId: string, limit = 20) {
  return getListenEntries(userId, undefined, limit);
}

export function countListens(userId: string) {
  return db.$count(listen, eq(listen.userId, userId));
}

export async function getLovedTracks(userId: string): Promise<number[]> {
  return db
    .select({ trackId: lovedTracks.trackId })
    .from(lovedTracks)
    .where(eq(lovedTracks.userId, userId))
    .then((rows) => rows.map((row) => row.trackId));
}

export async function setLovedTrack(
  userId: string,
  trackId: number,
  loved: boolean,
) {
  if (loved) {
    await db
      .insert(lovedTracks)
      .values({ userId, trackId, lovedAt: new Date() })
      .onConflictDoNothing();
    return;
  }

  await db
    .delete(lovedTracks)
    .where(
      and(eq(lovedTracks.userId, userId), eq(lovedTracks.trackId, trackId)),
    );
}

export async function countArtists(userId: string) {
  const rows = await db
    .select({ id: artist.id })
    .from(listen)
    .innerJoin(trackArtist, eq(listen.trackId, trackArtist.trackId))
    .innerJoin(artist, eq(trackArtist.artistId, artist.id))
    .where(eq(listen.userId, userId))
    .groupBy(artist.id);
  return rows.length;
}

export async function getActivity(userId: string) {
  const day = sql<number>`${listen.listenedAt} / 86400`;
  const rows = await db
    .select({ day, n: count() })
    .from(listen)
    .where(eq(listen.userId, userId))
    .groupBy(day);
  return new Map(rows.map((row) => [row.day, row.n]));
}

export async function getObsessionForUser(
  userId: string,
  _timestamp?: number,
): Promise<TrackSummary | null> {
  const timestamp = _timestamp ?? Date.now();
  const userObsessions = await db
    .select()
    .from(obsession)
    .where(eq(obsession.userId, userId));
  const latestObsession =
    userObsessions.toSorted((x, y) => {
      return y.startedAt.getTime() - x.startedAt.getTime();
    })[0] || null;
  const currentObsession =
    latestObsession && latestObsession.endedAt.getTime() > timestamp
      ? latestObsession
      : null;
  if (!currentObsession) {
    return null;
  }
  const t = await db
    .select()
    .from(track)
    .where(eq(track.id, currentObsession.trackId))
    .then((result) => result[0]);
  if (!t) {
    return null;
  }
  const a = t.albumId
    ? await db
        .select()
        .from(album)
        .where(eq(album.id, t.albumId))
        .then((result) => result[0])
    : null;
  return {
    track: t,
    album: a,
  };
}