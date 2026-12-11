import type { Album, Artist, Track } from "#lib/music-types.ts";
import { type Listen } from "#lib/server/db/schema.ts";
import { pfpUrlByArtistName } from "#lib/server/deezer.ts";
import { getPlayingNow, type PlayingNow } from "#lib/server/playing-now.ts";
import {
  countArtists,
  countListens,
  getActivity,
  getRecentListens,
  getTopAlbumsByUser,
  getTopArtistsByUser,
  getTopTracksByUser,
  getUserByUsername,
} from "#lib/server/query-helpers.ts";
import { defaultTheme, type UserTheme } from "#lib/theme.js";
import { error } from "@sveltejs/kit";
import { createHash } from "node:crypto";

type ProfileData = {
  displayName: string;
  pfpUrl: string;
  joined: Date;
  totalListens: number;
  totalArtists: number;
  totalLoved: number;
  bio: string;
  nowListening?: PlayingNow;
  obsession?: Track;
  recentListens: Listen[];
  topArtists?: Map<Artist, Listen[]>;
  topAlbums?: Map<Album, Listen[]>;
  topTracks?: Map<Track, number>;
  activity: Map<number, number>;
  selectedDays: 1 | 7 | 30 | 90 | 365;
  theme: UserTheme;
};

function getGravatarUrl(email: string): string {
  const emailHash = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");

  return `https://gravatar.com/avatar/${emailHash}?s=1024&d=identicon`;
}

export async function load({ params, url, depends }): Promise<ProfileData> {
  depends("app:user");
  const user = await getUserByUsername(params.username);

  if (!user) {
    error(404, "User not found");
  }

  const [recentListens, totalListens, totalArtists, counts] = await Promise.all(
    [
      getRecentListens(user.id),
      countListens(user.id),
      countArtists(user.id),
      getActivity(user.id),
    ],
  );

  const nowListening = getPlayingNow(user.id);

  const n = Number(url.searchParams.get("days"));
  const selectedDays = ([1, 7, 30, 90, 365].find((d) => d === n) ?? 7) as
    1 | 7 | 30 | 90 | 365;
  const period: [Date, Date] = [
    new Date(Date.now() - selectedDays * 24 * 60 * 60 * 1000),
    new Date(),
  ];

  const pfpUrl = ["twitter", "github"].includes(user.pfpSource)
    ? `https://unavatar.io/${user.pfpSource}/${params.username}?fallback=https://avatar.vercel.sh/${params.username}?size=256`
    : "steam" === user.pfpSource
      ? `https://unavatar.io/steam/id/${params.username}?fallback=https://avatar.vercel.sh/${params.username}?size=256`
      : "gravatar" === user.pfpSource
        ? getGravatarUrl(user.email)
        : `https://avatar.vercel.sh/${params.username}?size=256`;

  const topTracks = await getTopTracksByUser(user, 10, period);
  const topArtists = await getTopArtistsByUser(user, 10, period);
  const topArtistsWithPictures = new Map(
    await Promise.all(
      [...topArtists].map(
        async ([artist, artistListens]) =>
          [
            {
              ...artist,
              pfpUrl: await pfpUrlByArtistName(artist.name),
            },
            artistListens,
          ] as const,
      ),
    ),
  );
  const topAlbums = await getTopAlbumsByUser(user, 10, period);

  const days: number[] = Array.from(
    { length: 700 + new Date().getDay() },
    (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return Math.floor(date.getTime() / 1000 / 60 / 60 / 24);
    },
  );

  const activity = new Map(days.map((d) => [d, counts.get(d) ?? 0]));

  const savedTheme = user.theme && JSON.parse(user.theme);
  const theme: UserTheme = {
    colors: {
      ...defaultTheme.colors,
      ...(savedTheme.colors ?? {}),
    },
    fonts: {
      headings: {
        ...defaultTheme.fonts.headings,
        ...savedTheme.fonts?.headings,
      },
      body: {
        ...defaultTheme.fonts.body,
        ...savedTheme.fonts?.body,
      },
      labels: {
        ...defaultTheme.fonts.labels,
        ...savedTheme.fonts?.labels,
      },
    },
  };

  return {
    displayName: user.name,
    pfpUrl: pfpUrl,
    joined: user.createdAt,
    totalListens: totalListens,
    totalArtists: totalArtists,
    totalLoved: 1_234,
    bio: user.bio,
    nowListening: nowListening ?? undefined,
    obsession: undefined,
    recentListens: recentListens,
    topArtists: topArtistsWithPictures,
    topAlbums: topAlbums,
    topTracks: topTracks,
    activity: activity,
    selectedDays: selectedDays,
    theme: theme,
  };
}
