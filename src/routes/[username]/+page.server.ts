import type { ListenHistoryItem } from "#lib/listen-history.ts";
import type { ProfilePeriod } from "#lib/profile.ts";
import { type Artist } from "#lib/server/db/schema.ts";
import { mapListenEntry } from "#lib/server/listen-history.ts";
import {
  publicAlbum,
  publicArtist,
  publicNowPlaying,
  publicTrack,
} from "#lib/server/public-art.ts";
import { getPlayingNowMetadata } from "#lib/server/playing-now.ts";
import {
  countArtists,
  countListens,
  getActivity,
  getLovedTracks,
  getRecentListens,
  getTopAlbumsByUser,
  getTopArtistsByUser,
  getTopTracksByUser,
  getUserByUsername,
  type AlbumSummary,
  type TrackSummary,
} from "#lib/server/query-helpers.ts";
import { defaultTheme, type UserTheme } from "#lib/theme.js";
import { error } from "@sveltejs/kit";
import { getFaviconForTheme } from "./favicon";
import { pfpUrl } from "./pfp";
import { hydrateTheme } from "./theme";

type ProfileData = {
  displayName: string;
  favicon: string;
  pfpUrl: string;
  joined: Date;
  totalListens: number;
  totalArtists: number;
  lovedTracks: number[];
  bio: string;
  nowListening?: ReturnType<typeof publicNowPlaying>;
  obsession?: TrackSummary;
  recentListens: ListenHistoryItem[];
  topArtists?: Map<Artist, number>;
  topAlbums?: Map<AlbumSummary, number>;
  topTracks?: Map<TrackSummary, number>;
  activity: Map<number, number>;
  selectedDays: ProfilePeriod;
  theme: UserTheme;
};

export async function load({ params, url, depends }): Promise<ProfileData> {
  depends("app:user");
  const user = await getUserByUsername(params.username);

  if (!user) {
    error(404, "User not found");
  }

  const [recentListens, totalListens, totalArtists, lovedTracks, counts] =
    await Promise.all([
      getRecentListens(user.id),
      countListens(user.id),
      countArtists(user.id),
      getLovedTracks(user.id),
      getActivity(user.id),
    ]);

  const daysParameter = url.searchParams.get("days");
  const n = Number(daysParameter);
  const selectedDays =
    daysParameter === "all"
      ? ("all" as const)
      : (([1, 7, 30, 90, 180, 365].find((d) => d === n) ?? 7) as ProfilePeriod);
  const period: [Date | undefined, Date | undefined] =
    selectedDays === "all"
      ? [undefined, undefined]
      : [new Date(Date.now() - selectedDays * 24 * 60 * 60 * 1000), new Date()];

  const topTracks = await getTopTracksByUser(user, 10, period);
  const topArtists = await getTopArtistsByUser(user, 10, period);
  const topArtistsWithPictures = new Map(
    [...topArtists].map(([artist, count]) => [publicArtist(artist), count] as const),
  );
  const topAlbums = await getTopAlbumsByUser(user, 10, period);
  const publicTopAlbums = new Map(
    [...topAlbums].map(
      ([summary, count]) =>
        [
          {
            ...summary,
            album: publicAlbum(summary.album),
            artist: publicArtist(summary.artist),
          },
          count,
        ] as const,
    ),
  );
  const publicTopTracks = new Map(
    [...topTracks].map(
      ([summary, count]) =>
        [
          {
            ...summary,
            track: publicTrack(summary.track),
            album: summary.album && publicAlbum(summary.album),
          },
          count,
        ] as const,
    ),
  );
  const nowListening = await getPlayingNowMetadata(user.id);

  const days: number[] = Array.from(
    { length: 700 + new Date().getDay() },
    (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return Math.floor(date.getTime() / 1000 / 60 / 60 / 24);
    },
  );

  const activity = new Map(days.map((d) => [d, counts.get(d) ?? 0]));

  const savedTheme: UserTheme | null = user.theme && JSON.parse(user.theme);
  const theme: UserTheme = savedTheme ? hydrateTheme(savedTheme) : defaultTheme;

  return {
    displayName: user.name,
    favicon: getFaviconForTheme(theme),
    pfpUrl: pfpUrl(user),
    joined: user.createdAt,
    totalListens: totalListens,
    totalArtists: totalArtists,
    lovedTracks,
    bio: user.bio,
    nowListening: nowListening
      ? publicNowPlaying(nowListening)
      : undefined,
    obsession: undefined,
    recentListens: recentListens.map(mapListenEntry),
    topArtists: topArtistsWithPictures,
    topAlbums: publicTopAlbums,
    topTracks: publicTopTracks,
    activity: activity,
    selectedDays: selectedDays,
    theme: theme,
  };
}
