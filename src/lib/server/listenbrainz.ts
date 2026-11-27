import type { listen } from "./db/schema.ts";

export type ListenBrainzSubmissionItem = {
  listened_at: number;
  track_metadata: {
    artist_name: string;
    track_name: string;
    release_name?: unknown;
    additional_info?: unknown;
  };
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mapListenBrainzToListen(
  item: ListenBrainzSubmissionItem,
  userId: string,
) {
  const metadata = item.track_metadata;
  const info = isRecord(metadata.additional_info)
    ? metadata.additional_info
    : {};
  const { duration, duration_ms, artist_names, ...rest } = info;

  return {
    userId,
    listenedAt: new Date(item.listened_at * 1000),
    artistName: metadata.artist_name,
    artistNames:
      Array.isArray(artist_names) &&
      artist_names.every((artistName) => typeof artistName === "string")
        ? artist_names
        : null,
    trackName: metadata.track_name,
    releaseName:
      typeof metadata.release_name === "string" ? metadata.release_name : null,
    durationMs:
      typeof duration_ms === "number"
        ? duration_ms
        : typeof duration === "number" && duration
          ? Math.round(duration * 1000)
          : null,
    additionalInfo: rest,
  };
}

export function mapListenToListenBrainz(
  listenItem: typeof listen.$inferSelect,
  userName: string,
) {
  const additionalInfo: Record<string, unknown> = {
    ...(listenItem.additionalInfo ?? {}),
  };
  if (listenItem.artistNames !== null) {
    additionalInfo.artist_names = listenItem.artistNames;
  }
  if (listenItem.durationMs !== null) {
    additionalInfo.duration_ms = listenItem.durationMs;
  }

  return {
    listened_at: Math.floor(listenItem.listenedAt.getTime() / 1000),
    inserted_at: Math.floor(listenItem.createdAt.getTime() / 1000),
    user_name: userName,
    track_metadata: {
      artist_name: listenItem.artistName,
      track_name: listenItem.trackName,
      ...(listenItem.releaseName !== null && {
        release_name: listenItem.releaseName,
      }),
      ...(Object.keys(additionalInfo).length > 0
        ? { additional_info: additionalInfo }
        : {}),
    },
  };
}
