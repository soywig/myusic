import {
  artUrlFromReleaseGroupMbid,
  artUrlFromReleaseMbid,
} from "#lib/cover-art.ts";
import type { Scrobble } from "#lib/scrobble.ts";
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
  scrobble?: Scrobble,
  alternateReleaseMbids: string[] = [],
): Promise<string | undefined> {
  if (isHttpsUrl(scrobble?.artUrl)) return scrobble.artUrl;

  // in priority order, deduped, capped so we don't spam the archive
  const candidates = [
    ...new Set([
      validMbid(scrobble?.releaseGroupMbid)
        ? artUrlFromReleaseGroupMbid(scrobble.releaseGroupMbid)
        : undefined,
      validMbid(scrobble?.releaseMbid)
        ? artUrlFromReleaseMbid(scrobble.releaseMbid)
        : undefined,
      ...alternateReleaseMbids.filter(validMbid).map(artUrlFromReleaseMbid),
    ]),
  ]
    .filter((u): u is string => !!u)
    .slice(0, 6);

  const exists = await Promise.all(candidates.map(coverArtExists));
  return candidates.find((_, i) => exists[i]); // first hit wins, priority kept
}
