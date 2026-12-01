import { artUrlFromReleaseGroupMbid } from "#lib/cover-art.ts";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { metadataLookup } from "./db/schema";
import type { TrackMetadata } from "./listenbrainz-types";

const base = "https://musicbrainz.org/ws/2";
const userAgent =
  "myusic/1.0.0 (https://github.com/soywig/myusic, hello@soywig.space)";

const esc = (s: string) => s.replace(/["\\]/g, "\\$&");

export async function enhanceTrackMetadata(
  metadata: TrackMetadata,
): Promise<TrackMetadata | null> {
  const rec = await findRecording(metadata);
  if (!rec) return null;

  const release =
    rec.releases?.find((r: any) => r.title === metadata.release_name) ??
    rec.releases?.find((r: any) => r.status === "Official") ??
    rec.releases?.[0];

  return {
    ...metadata,
    release_name: metadata.release_name ?? release.title,
    additional_info: {
      ...metadata.additional_info,
      artist_mbids:
        metadata.additional_info?.artist_mbids ??
        rec["artist-credit"]?.map((ac: any) => ac.artist.id),
      recording_mbid: metadata.additional_info?.recording_mbid ?? rec.id,
      release_group_mbid:
        metadata.additional_info?.release_group_mbid ??
        release["release-group"]?.id,
      release_mbid: metadata.additional_info?.release_mbid ?? release.id,
      tracknumber:
        metadata.additional_info?.tracknumber ??
        release.media[0].track[0].number,
    },
  };
}

async function mb(path: string) {
  return fetch(`${base}${path}`, { headers: { "User-Agent": userAgent } });
}

async function findRecording(m: TrackMetadata): Promise<any | null> {
  const recordingMbid = m.additional_info?.recording_mbid as string | undefined;
  const isrc = m.additional_info?.isrc as string | undefined;

  if (recordingMbid) {
    const res = await mb(
      `/recording/${recordingMbid}?inc=releases+release-groups+artist-credits&fmt=json`,
    );
    return res.ok ? await res.json() : null;
  }

  const query = isrc
    ? `isrc:${isrc}`
    : `recording:"${esc(m.track_name)}" AND artist:"${esc(m.artist_name)}"` +
      (m.release_name ? ` AND release:"${esc(m.release_name)}"` : "");

  const res = await mb(
    `/recording?query=${encodeURIComponent(query)}&fmt=json`,
  );
  if (!res.ok) return null;

  const { recordings } = await res.json();
  const best = recordings?.[0];

  if (!best || best.score < 90) return null;
  return best;
}

let last = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = last.then(job);
  last = run
    .catch(() => {})
    .then(() => new Promise((r) => setTimeout(r, 1100)));
  return run;
}

const RETRY_NOT_FOUND_MS = 1000 * 60 * 60 * 24 * 30;
export async function resolveTrack(
  metadata: TrackMetadata,
): Promise<TrackMetadata | null> {
  const isrc = metadata.additional_info?.isrc as string | undefined;
  const key =
    isrc ??
    `${metadata.artist_name}|${metadata.track_name}|${metadata.release_name ?? ""}`;

  const [row] = await db
    .select()
    .from(metadataLookup)
    .where(eq(metadataLookup.key, key));
  if (row) {
    const stale =
      !row.result && Date.now() - row.checkedAt.getTime() > RETRY_NOT_FOUND_MS;
    if (!stale) return (row.result as TrackMetadata | null) ?? null;
  }
  const result = await enqueue(() => enhanceTrackMetadata(metadata)).catch(
    (err) => {
      console.error("[MusicBrainz Lookup Failed]", err);
      return undefined;
    },
  );
  if (result === undefined) return null;
  const enrichedResult = result
    ? {
        ...result,
        additional_info: {
          ...result.additional_info,
          ...(result.additional_info?.release_group_mbid
            ? {
                art_url: artUrlFromReleaseGroupMbid(
                  result.additional_info.release_group_mbid,
                ),
              }
            : {}),
        },
      }
    : null;
  await db
    .insert(metadataLookup)
    .values({ key, result: enrichedResult, checkedAt: new Date() })
    .onConflictDoUpdate({
      target: metadataLookup.key,
      set: { result: enrichedResult, checkedAt: new Date() },
    });
  return enrichedResult;
}
