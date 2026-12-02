import { eq } from "drizzle-orm";
import { db } from "./db";
import { metadataLookup } from "./db/schema";
import type { TrackAdditionalInfo, TrackMetadata } from "./listenbrainz/types";
import { findCoverArt, isHttpsUrl } from "./musicbrainz/artwork";
import { findRecording, findReleaseGroupMbid } from "./musicbrainz/search";
import type { MbRecording } from "./musicbrainz/types";

const NO_ART_RETRY_MS = 1000 * 60 * 60 * 24; // 24 hours

const inFlightLookups = new Map<string, Promise<TrackMetadata | null>>();

const withInfo = (
  m: TrackMetadata,
  info: TrackAdditionalInfo,
  art?: string,
): TrackMetadata => ({
  ...m,
  additional_info: art ? { ...info, art_url: art } : info,
});

export async function resolveTrack(
  metadata: TrackMetadata,
): Promise<TrackMetadata | null> {
  const isrc =
    typeof metadata.additional_info?.isrc === "string"
      ? metadata.additional_info.isrc.trim()
      : "";
  const key =
    isrc ||
    `${metadata.artist_name}|${metadata.track_name}|${metadata.release_name ?? ""}`;
  const pending = inFlightLookups.get(key);
  if (pending) return pending;

  const lookup = resolveTrackForKey(metadata, key);
  inFlightLookups.set(key, lookup);
  try {
    return await lookup;
  } finally {
    if (inFlightLookups.get(key) === lookup) inFlightLookups.delete(key);
  }
}

export async function enhanceTrackMetadata(
  m: TrackMetadata,
): Promise<TrackMetadata | null> {
  // the scrobble might have enough information to get art
  const art = await findCoverArt(m.additional_info);
  if (art) return withInfo(m, m.additional_info ?? {}, art);

  // if not, find the recording on MusicBrainz
  const rec = await findRecording(m);
  if (rec) return fromRecording(m, rec);

  // last resort: guess the release group
  const releaseGroupMbid = await findReleaseGroupMbid(m);
  if (!releaseGroupMbid) return null;
  const info = { ...m.additional_info, release_group_mbid: releaseGroupMbid };
  return withInfo(m, info, await findCoverArt(info));
}

async function fromRecording(
  m: TrackMetadata,
  rec: MbRecording,
): Promise<TrackMetadata> {
  const releases = rankReleases(rec, m.release_name);
  const release = releases[0];
  const old = m.additional_info;

  const info: TrackAdditionalInfo = {
    ...old,
    artist_mbids:
      old?.artist_mbids ??
      rec["artist-credit"]?.flatMap((c) => (c.artist?.id ? [c.artist.id] : [])),
    recording_mbid: old?.recording_mbid ?? rec.id,
    release_group_mbid:
      old?.release_group_mbid ?? release?.["release-group"]?.id,
    release_mbid: old?.release_mbid ?? release?.id,
    tracknumber: old?.tracknumber ?? release?.media?.[0]?.track?.[0]?.number,
  };
  const art = await findCoverArt(
    info,
    releases.map((r) => r.id),
  );
  const releaseName = m.release_name ?? release?.title;
  return {
    ...withInfo(m, info, art),
    ...(releaseName ? { release_name: releaseName } : {}),
  };
}

async function resolveTrackForKey(
  m: TrackMetadata,
  key: string,
): Promise<TrackMetadata | null> {
  const [row] = await db
    .select()
    .from(metadataLookup)
    .where(eq(metadataLookup.key, key));
  if (row) {
    const cached = row.result as TrackMetadata | null;
    const stillFresh = Date.now() - row.checkedAt.getTime() < NO_ART_RETRY_MS;
    if (stillFresh || isHttpsUrl(cached?.additional_info?.art_url))
      return cached ?? null;
  }

  let result: TrackMetadata | null;
  try {
    result = await enhanceTrackMetadata(m);
  } catch (error) {
    console.error("[Track Metadata Lookup Failed]", error);
    return null; // don't cache a crash as "no art"
  }

  await db
    .insert(metadataLookup)
    .values({ key, result, checkedAt: new Date() })
    .onConflictDoUpdate({
      target: metadataLookup.key,
      set: { result, checkedAt: new Date() },
    });
  return result;
}

// same-title releases first, then official ones, then the rest
function rankReleases(rec: MbRecording, releaseName?: string) {
  const all = rec.releases ?? [];
  return [
    ...new Set([
      ...all.filter((r) => r.title === releaseName),
      ...all.filter((r) => r.status === "Official"),
      ...all,
    ]),
  ];
}
