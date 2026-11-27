import type { listen } from "./db/schema.ts";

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
