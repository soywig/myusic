import PQueue from "p-queue";
import pRetry from "p-retry";

const BASE = "https://musicbrainz.org/ws/2";
const USER_AGENT =
  "myusic/1.0.0 (https://github.com/soywig/myusic, hello@soywig.space)";

const queue = new PQueue({ concurrency: 1, interval: 1100, intervalCap: 1 });

/** Queue a request to the MusicBrainz API. */
export function queueMusicBrainzRequest(path: string): Promise<Response> {
  return pRetry(
    async () => {
      const res = await queue.add(() =>
        fetch(`${BASE}${path}`, {
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(10_000),
        }),
      );
      if (!res)
        throw new Error("MusicBrainz request was dropped from the queue");

      // throwing = "please retry me"; anything else goes back to the caller
      if (res.status === 429 || res.status === 408 || res.status >= 500) {
        throw new Error(`MusicBrainz responded with ${res.status}`);
      }
      return res;
    },
    { retries: 3, minTimeout: 5_000, factor: 2 },
  );
}
