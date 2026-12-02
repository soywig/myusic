import {
  artUrlFromReleaseGroupMbid,
  artUrlFromReleaseMbid,
} from "#lib/cover-art.ts";
import type { TrackAdditionalInfo } from "../listenbrainz/types";
import { validMbid } from "./search";

export function isHttpsUrl(v: unknown): v is string {
  try {
    return typeof v === "string" && new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}

async function coverArtExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok && !!res.headers.get("content-type")?.startsWith("image/");
  } catch (error) {
    console.warn("[Cover Art Archive] check failed", error);
    return false;
  }
}

export async function findCoverArt(
  info?: TrackAdditionalInfo,
  alternateReleaseMbids: string[] = [],
): Promise<string | undefined> {
  if (isHttpsUrl(info?.art_url)) return info.art_url;

  // in priority order, deduped, capped so we don't spam the archive
  const candidates = [
    ...new Set([
      validMbid(info?.release_group_mbid)
        ? artUrlFromReleaseGroupMbid(info.release_group_mbid)
        : undefined,
      validMbid(info?.release_mbid)
        ? artUrlFromReleaseMbid(info.release_mbid)
        : undefined,
      ...alternateReleaseMbids.filter(validMbid).map(artUrlFromReleaseMbid),
    ]),
  ]
    .filter((u): u is string => !!u)
    .slice(0, 6);

  const exists = await Promise.all(candidates.map(coverArtExists));
  return candidates.find((_, i) => exists[i]); // first hit wins, priority kept
}
