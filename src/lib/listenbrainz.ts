import type { Scrobble } from "./scrobble.ts";

export type ListenBrainzSubmissionItem = {
  listened_at?: number;
  track_metadata: TrackMetadata;
};

export type TrackMetadata = {
  artist_name: string;
  track_name: string;
  release_name?: string;
  additional_info?: TrackAdditionalInfo;
};

export type TrackAdditionalInfo = {
  duration?: number;
  duration_ms?: number;
  artist_names?: string[];
  artist_mbids?: string[];
  art_url?: string;
  release_group_mbid?: string;
  release_mbid?: string;
  recording_mbid?: string;
  isrc?: string;
  [key: string]: unknown;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseListenBrainzSubmissionItem(
  value: unknown,
  requireListenedAt: boolean,
): ListenBrainzSubmissionItem | null {
  if (!isRecord(value) || !isRecord(value.track_metadata)) return null;

  const metadata = value.track_metadata;
  if (
    typeof metadata.artist_name !== "string" ||
    metadata.artist_name.trim().length === 0 ||
    typeof metadata.track_name !== "string" ||
    metadata.track_name.trim().length === 0
  ) {
    return null;
  }

  let listenedAt: number | undefined;
  if (Object.hasOwn(value, "listened_at")) {
    if (
      typeof value.listened_at !== "number" ||
      !Number.isSafeInteger(value.listened_at) ||
      !Number.isFinite(new Date(value.listened_at * 1000).getTime())
    ) {
      return null;
    }
    listenedAt = value.listened_at;
  } else if (requireListenedAt) {
    return null;
  }

  const additionalInfo = isRecord(metadata.additional_info)
    ? metadata.additional_info
    : undefined;
  return {
    ...(listenedAt === undefined ? {} : { listened_at: listenedAt }),
    track_metadata: {
      artist_name: metadata.artist_name,
      track_name: metadata.track_name,
      ...(typeof metadata.release_name === "string"
        ? { release_name: metadata.release_name }
        : {}),
      ...(additionalInfo ? { additional_info: additionalInfo } : {}),
    },
  };
}

export function mapListenBrainzToScrobble(
  item: ListenBrainzSubmissionItem,
): Scrobble {
  const metadata = item.track_metadata;
  const info = isRecord(metadata.additional_info)
    ? metadata.additional_info
    : {};
  const durationMs =
    typeof info.duration_ms === "number" &&
    Number.isSafeInteger(info.duration_ms) &&
    info.duration_ms > 0
      ? info.duration_ms
      : typeof info.duration === "number" &&
          Number.isFinite(info.duration) &&
          info.duration > 0
        ? Math.round(info.duration * 1000)
        : undefined;
  const artists =
    Array.isArray(info.artist_names) &&
    info.artist_names.every(
      (name) => typeof name === "string" && name.trim().length > 0,
    )
      ? info.artist_names
    : undefined;
  const artistMbids =
    Array.isArray(info.artist_mbids) &&
    info.artist_mbids.every((mbid) => typeof mbid === "string")
      ? info.artist_mbids
    : undefined;
  return {
    artist: metadata.artist_name,
    ...(artists?.length ? { artists } : {}),
    ...(artistMbids?.length ? { artistMbids } : {}),
    title: metadata.track_name,
    ...(typeof metadata.release_name === "string"
      ? { album: metadata.release_name }
      : {}),
    ...(durationMs === undefined ? {} : { durationMs }),
    ...(typeof info.isrc === "string" ? { isrc: info.isrc } : {}),
    ...(typeof info.art_url === "string" ? { artUrl: info.art_url } : {}),
    ...(typeof info.release_mbid === "string"
      ? { releaseMbid: info.release_mbid }
      : {}),
    ...(typeof info.release_group_mbid === "string"
      ? { releaseGroupMbid: info.release_group_mbid }
      : {}),
    ...(typeof info.recording_mbid === "string"
      ? { recordingMbid: info.recording_mbid }
      : {}),
  };
}
