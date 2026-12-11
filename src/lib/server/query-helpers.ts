import type { Album, Artist, Track } from "#lib/music-types.ts";
import { db } from "#lib/server/db/index.ts";
import { listen, user, type Listen } from "#lib/server/db/schema.ts";
import type { User } from "better-auth/types";
import { and, count, desc, eq, gt, lt, sql, type SQL } from "drizzle-orm";

function getListenConditions(userId: string, period?: [Date, Date]): SQL[] {
  const conditions = [eq(listen.userId, userId)];

  if (period) {
    conditions.push(
      gt(listen.listenedAt, period[0]),
      lt(listen.listenedAt, period[1]),
    );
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

export async function getListensByUser(
  user: User,
  period?: [Date, Date],
): Promise<Listen[]> {
  return await db
    .select()
    .from(listen)
    .where(and(...getListenConditions(user.id, period)))
    .orderBy(desc(listen.listenedAt));
}

export async function getTopTracksByUser(
  user: User,
  limit?: number,
  period?: [Date, Date],
): Promise<Map<Track, number>> {
  const topTracksQuery = db
    .select({
      artistName: listen.artistName,
      trackName: listen.trackName,
      artUrl: sql<
        string | null
      >`json_extract(${listen.additionalInfo}, '$.art_url')`,
      listenCount: count(),
    })
    .from(listen)
    .where(and(...getListenConditions(user.id, period)))
    .groupBy(listen.artistName, listen.trackName)
    .orderBy(desc(count()));
  const topTracks = await (limit === undefined
    ? topTracksQuery
    : topTracksQuery.limit(limit));

  return new Map(
    topTracks.map(
      ({ artistName, trackName, artUrl, listenCount }) =>
        [
          { artistName, trackName, artUrl: artUrl ?? undefined },
          listenCount,
        ] as const,
    ),
  );
}

export async function getTopArtistsByUser(
  user: User,
  limit?: number,
  period?: [Date, Date],
): Promise<Map<Artist, Listen[]>> {
  const userListens = await db
    .select()
    .from(listen)
    .where(and(...getListenConditions(user.id, period)))
    .orderBy(desc(listen.listenedAt));

  const listensByArtist = new Map<string, Listen[]>();
  for (const userListen of userListens) {
    const artistNames = userListen.artistNames?.length
      ? new Set(userListen.artistNames)
      : new Set([userListen.artistName]);

    for (const artistName of artistNames) {
      const artistListens = listensByArtist.get(artistName) ?? [];
      artistListens.push(userListen);
      listensByArtist.set(artistName, artistListens);
    }
  }

  const topArtists = [...listensByArtist.entries()].sort(
    ([, artistListensA], [, artistListensB]) =>
      artistListensB.length - artistListensA.length,
  );
  const limitedTopArtists =
    limit === undefined || limit < 0 ? topArtists : topArtists.slice(0, limit);

  return new Map(
    limitedTopArtists.map(([artistName, artistListens]) => [
      { name: artistName },
      artistListens,
    ]),
  );
}

export async function getTopAlbumsByUser(
  user: User,
  limit?: number,
  period?: [Date, Date],
): Promise<Map<Album, Listen[]>> {
  const topAlbumsQuery = db
    .select({
      artistName: listen.artistName,
      releaseName: listen.releaseName,
    })
    .from(listen)
    .where(and(...getListenConditions(user.id, period)))
    .groupBy(listen.artistName, listen.releaseName)
    .orderBy(desc(count()));
  const topAlbums = await (limit === undefined
    ? topAlbumsQuery
    : topAlbumsQuery.limit(limit));

  const userListens = await db
    .select()
    .from(listen)
    .where(and(...getListenConditions(user.id, period)))
    .orderBy(desc(listen.listenedAt));

  return new Map(
    topAlbums.map(({ artistName, releaseName }) => [
      {
        name: releaseName ?? "Unknown Album",
        artist: artistName,
        artUrl: userListens.findLast(
          (l) => l.artistName === artistName && l.releaseName === releaseName,
        )?.additionalInfo?.art_url as string | undefined,
      },
      userListens.filter(
        (userListen) =>
          userListen.artistName === artistName &&
          userListen.releaseName === releaseName,
      ),
    ]),
  );
}

export function getRecentListens(userId: string, limit = 20) {
  return db
    .select()
    .from(listen)
    .where(eq(listen.userId, userId))
    .orderBy(desc(listen.listenedAt))
    .limit(limit);
}

export function countListens(userId: string) {
  return db.$count(listen, eq(listen.userId, userId));
}

export async function countArtists(userId: string) {
  const row = await db.get<{ n: number }>(sql`
    select count(*) as n from (
      select artist_name from listen
      where user_id = ${userId}
        and coalesce(json_array_length(artist_names), 0) = 0
      union
      select j.value from listen, json_each(listen.artist_names) as j
      where user_id = ${userId}
    )`);
  return row?.n ?? 0;
}

export async function getActivity(userId: string) {
  const day = sql<number>`${listen.listenedAt} / 86400`;
  const rows = await db
    .select({ day, n: count() })
    .from(listen)
    .where(eq(listen.userId, userId))
    .groupBy(day);
  return new Map(rows.map((r) => [r.day, r.n]));
}