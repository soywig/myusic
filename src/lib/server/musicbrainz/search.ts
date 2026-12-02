import type { TrackMetadata } from "../listenbrainz/types";
import { queueMusicBrainzRequest } from "./client";
import type { MbRecording, MbReleaseGroup } from "./types";

const MBID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validMbid = (v: unknown): v is string =>
  typeof v === "string" && MBID_PATTERN.test(v);

const escapeLucene = (v: string) =>
  v.replace(/[+\-&|!(){}\[\]^"~*?:\\/]/g, "\\$&");

// "Song (feat. X)" -> "Song", "Album (Deluxe Edition)" -> "Album"
const FEAT_PATTERN =
  /\s*[\[(]?\s*(?:feat(?:uring)?|ft)\.?\s+[^)\]]*[\])]?\s*$/i;
// "Song (Remastered 2020)" -> "Song", "Album [Deluxe Edition]" -> "Album"
const EDITION_PATTERN =
  /\s*(?:[-–—]\s*)?\(?\s*(?:(?:\d{4}\s+)?remaster(?:ed)?(?:\s+\d{4})?|deluxe|expanded|anniversary|special edition)[^)\]]*\)?\s*$/i;
const cleanTitle = (t: string) =>
  t.replace(FEAT_PATTERN, "").replace(EDITION_PATTERN, "").trim();

// "Beyoncé!" and "beyonce" should compare equal
const normalizedName = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\p{P}\p{S}\s]/gu, "");

export async function findRecording(
  m: TrackMetadata,
): Promise<MbRecording | null> {
  const { recording_mbid, isrc } = m.additional_info ?? {};

  if (validMbid(recording_mbid)) {
    const rec = await fetchMusicBrainzJson<MbRecording>(
      `/recording/${recording_mbid}?inc=releases+release-groups+artist-credits&fmt=json`,
      "Recording lookup",
    );
    if (rec) return rec;
  }

  const artist = escapeLucene(m.artist_name);
  const queries: string[] = [];
  if (typeof isrc === "string" && isrc.trim()) {
    queries.push(`isrc:${escapeLucene(isrc.trim())}`);
  }
  for (const title of new Set([m.track_name, cleanTitle(m.track_name)])) {
    queries.push(`recording:"${escapeLucene(title)}" AND artist:"${artist}"`);
  }

  for (const query of queries) {
    const rec = await searchRecording(query, m.release_name);
    if (rec) return rec;
  }
  return null;
}

export async function findReleaseGroupMbid(
  m: TrackMetadata,
): Promise<string | undefined> {
  // singles are often a release group named after the track, hence the last one
  const names = new Set(
    [
      m.release_name,
      m.release_name && cleanTitle(m.release_name),
      cleanTitle(m.track_name),
    ].filter((n): n is string => !!n),
  );

  for (const name of names) {
    const query = `releasegroup:"${escapeLucene(name)}" AND artist:"${escapeLucene(m.artist_name)}"`;
    const data = await fetchMusicBrainzJson<{
      "release-groups"?: MbReleaseGroup[];
    }>(
      `/release-group?query=${encodeURIComponent(query)}&fmt=json`,
      "Release-group search",
    );
    const wanted = normalizedName(name);
    const group = data?.["release-groups"]?.find(
      (g) => (g.score ?? 0) >= 90 && normalizedName(g.title) === wanted,
    );
    if (group && validMbid(group.id)) return group.id;
  }
  return undefined;
}

/** Make a request to the MusicBrainz API, **and return as JSON**. */
async function fetchMusicBrainzJson<T>(
  path: string,
  label: string,
): Promise<T | null> {
  const res = await queueMusicBrainzRequest(path);
  if (!res.ok) {
    if (res.status !== 404)
      console.warn(`[MusicBrainz] ${label} returned HTTP ${res.status}`);
    return null;
  }
  return res.json();
}

async function searchRecording(query: string, releaseName?: string) {
  const data = await fetchMusicBrainzJson<{ recordings?: MbRecording[] }>(
    `/recording?query=${encodeURIComponent(query)}&fmt=json`,
    "Recording search",
  );

  const good = data?.recordings?.filter((r) => (r.score ?? 0) >= 90) ?? [];
  // prefer a hit that's on the same release, otherwise just the best one

  return (
    good.find((r) => r.releases?.some((rel) => rel.title === releaseName)) ??
    good[0] ??
    null
  );
}
