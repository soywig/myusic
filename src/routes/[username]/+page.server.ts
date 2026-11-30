import type { Album, Artist, Track } from "#lib/music-types.ts";
import { type Listen } from "#lib/server/db/schema.ts";
import {
  getListensByUser,
  getTopAlbumsByUser,
  getTopArtistsByUser,
  getTopTracksByUser,
  getUserByUsername,
} from "#lib/server/query-helpers.ts";
import { getPlayingNow, type PlayingNow } from "#lib/server/playing-now.ts";
import { error } from "@sveltejs/kit";

type ProfileData = {
  displayName: string;
  joined: Date;
  totalListens: number;
  totalArtists: number;
  totalLoved: number;
  bio: string;
  nowListening?: PlayingNow;
  recentListens: Listen[];
  topArtists?: Map<Artist, Listen[]>;
  topAlbums?: Map<Album, Listen[]>;
  topTracks?: Map<Track, number>;
};

export async function load({ params }): Promise<ProfileData> {
  const user = await getUserByUsername(params.username);

  if (!user) {
    error(404, "User not found");
  }

  const listens: Listen[] = await getListensByUser(user);

  const nowListening = getPlayingNow(user.id);

  const topTracks = await getTopTracksByUser(user, 10);
  const topArtists = await getTopArtistsByUser(user);
  const topAlbums = await getTopAlbumsByUser(user, 10);

  return {
    displayName: user.name,
    joined: user.createdAt,
    totalListens: listens.length,
    totalArtists: topArtists.size,
    totalLoved: 1_234,
    bio: `Lorem ipsum dolor sit amet, consectetur adipiscing elit.
    Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.`,
    nowListening: nowListening ?? undefined,
    recentListens: listens.slice(0, 10),
    topArtists: new Map([...topArtists].slice(0, 10)),
    topAlbums: topAlbums,
    topTracks: topTracks,
  };
}
