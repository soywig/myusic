import type { ListenHistoryItem } from "#lib/listen-history.ts";
import type { Scrobble } from "#lib/scrobble.ts";
import { publicAlbum, publicTrack } from "./public-art.ts";
import type { ListenWithTrack } from "./query-helpers.ts";

export function mapListenEntry({
  listen,
  track,
  album,
  artists,
}: ListenWithTrack): ListenHistoryItem {
  const artUrl =
    (album && publicAlbum(album).artUrl) ?? publicTrack(track).artUrl;
  const artistMbids = artists.flatMap((artist) =>
    artist.mbid ? [artist.mbid] : [],
  );
  const scrobble: Scrobble = {
    artist: track.artistCredit,
    artists: artists.map((artist) => artist.name),
    ...(artistMbids.length === artists.length && artistMbids.length > 0
      ? { artistMbids }
      : {}),
    title: track.title,
    ...(album ? { album: album.title } : {}),
    ...(track.durationMs === null ? {} : { durationMs: track.durationMs }),
    ...(track.isrc ? { isrc: track.isrc } : {}),
    ...(track.recordingMbid ? { recordingMbid: track.recordingMbid } : {}),
  };

  return {
    listenedAt: listen.listenedAt.toISOString(),
    trackId: track.id,
    scrobble,
    ...(artUrl ? { artUrl } : {}),
  };
}
