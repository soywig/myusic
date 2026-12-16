import { ORIGIN } from "$app/env/private";
import type { Album, Artist, Listen, Track } from "../db/schema.ts";
import { publicAlbum, publicNowPlaying, publicTrack } from "../public-art.ts";
import type { NowListening } from "../playing-now.ts";
import type { Scrobble } from "#lib/scrobble.ts";

function mapScrobbleToListenBrainzMetadata(scrobble: Scrobble) {
  const additionalInfo: Record<string, unknown> = {};
  if (scrobble.artists?.length) additionalInfo.artist_names = scrobble.artists;
  if (scrobble.artistMbids?.length)
    additionalInfo.artist_mbids = scrobble.artistMbids;
  if (scrobble.durationMs !== undefined)
    additionalInfo.duration_ms = scrobble.durationMs;
  if (scrobble.isrc) additionalInfo.isrc = scrobble.isrc;
  if (scrobble.artUrl) additionalInfo.art_url = scrobble.artUrl;
  if (scrobble.releaseMbid)
    additionalInfo.release_mbid = scrobble.releaseMbid;
  if (scrobble.releaseGroupMbid)
    additionalInfo.release_group_mbid = scrobble.releaseGroupMbid;
  if (scrobble.recordingMbid)
    additionalInfo.recording_mbid = scrobble.recordingMbid;

  return {
    artist_name: scrobble.artist,
    track_name: scrobble.title,
    ...(scrobble.album ? { release_name: scrobble.album } : {}),
    ...(Object.keys(additionalInfo).length > 0
      ? { additional_info: additionalInfo }
      : {}),
  };
}

export function mapListenToListenBrainz(
  listenItem: Listen,
  trackItem: Track,
  albumItem: Album | null,
  artists: Artist[],
  userName: string,
) {
  const localArtUrl =
    (albumItem && publicAlbum(albumItem).artUrl) ??
    publicTrack(trackItem).artUrl;
  const artistMbids = artists.flatMap((artist) =>
    artist.mbid ? [artist.mbid] : [],
  );
  const scrobble: Scrobble = {
    artist: trackItem.artistCredit,
    artists: artists.map((artist) => artist.name),
    ...(artistMbids.length === artists.length && artistMbids.length > 0
      ? { artistMbids }
      : {}),
    title: trackItem.title,
    ...(albumItem ? { album: albumItem.title } : {}),
    ...(trackItem.durationMs === null
      ? {}
      : { durationMs: trackItem.durationMs }),
    ...(trackItem.isrc ? { isrc: trackItem.isrc } : {}),
    ...(localArtUrl ? { artUrl: new URL(localArtUrl, ORIGIN).toString() } : {}),
    ...(albumItem?.releaseMbid
      ? { releaseMbid: albumItem.releaseMbid }
      : {}),
    ...(albumItem?.releaseGroupMbid
      ? { releaseGroupMbid: albumItem.releaseGroupMbid }
      : {}),
    ...(trackItem.recordingMbid
      ? { recordingMbid: trackItem.recordingMbid }
      : {}),
  };

  return {
    listened_at: Math.floor(listenItem.listenedAt.getTime() / 1000),
    inserted_at: Math.floor(listenItem.createdAt.getTime() / 1000),
    user_name: userName,
    track_metadata: mapScrobbleToListenBrainzMetadata(scrobble),
  };
}

export function mapPlayingNowToListenBrainz(
  track: NowListening,
  userName: string,
) {
  const { startedAt: _startedAt, ...scrobble } = publicNowPlaying(
    track,
    userName,
    ORIGIN,
  );
  return {
    playing_now: true,
    track_metadata: mapScrobbleToListenBrainzMetadata(scrobble),
    user_name: userName,
  };
}
