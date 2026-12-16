import { createHash } from "node:crypto";
import type { NowListening } from "./playing-now.ts";

type HasArt = { id: number; artUrl: string | null };

export const publicArtist = <T extends { id: number }>(artist: T) => ({
  ...artist,
  pfpUrl: `/api/assets/artists/${artist.id}/image`,
});

export const publicAlbum = <T extends HasArt>(a: T) => ({
  ...a,
  artUrl: a.artUrl ? `/api/assets/albums/${a.id}/image` : null,
});

// for tracks that have art but no album
export const publicTrack = <T extends HasArt>(t: T) => ({
  ...t,
  artUrl: t.artUrl ? `/api/assets/tracks/${t.id}/image` : null,
});

export const artHash = (url: string) =>
  createHash("sha256").update(url).digest("hex").slice(0, 16);

export const publicNowPlaying = (
  track: NowListening,
  username: string,
  origin?: string,
) => {
  const imagePath = track.artUrl
    ? `/api/assets/now-playing/${encodeURIComponent(username)}/image?v=${artHash(track.artUrl)}`
    : undefined;

  return {
    ...track,
    artUrl: imagePath
      ? origin
        ? new URL(imagePath, origin).toString()
        : imagePath
      : undefined,
  };
};
