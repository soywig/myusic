import { getUserByUsername } from "#lib/server/query-helpers.ts";
import { publicNowPlaying } from "#lib/server/public-art.ts";
import {
  getPlayingNow,
  getPlayingNowMetadata,
  subscribe,
} from "#lib/server/playing-now.ts";
import { error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, request }) => {
  const user = await getUserByUsername(params.username);

  if (!user) {
    error(404, "User not found");
  }

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | undefined;
  let heartbeat: ReturnType<typeof setInterval> | undefined;

  const cleanup = () => {
    clearInterval(heartbeat);
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = undefined;
    }
  };

  const stream = new ReadableStream({
    start(controller) {
      const send = async (track: ReturnType<typeof getPlayingNow>) => {
        try {
          const metadata = track
            ? await getPlayingNowMetadata(user.id, track)
            : null;
          if (
            (track && (!metadata || getPlayingNow(user.id) !== track)) ||
            (!track && getPlayingNow(user.id))
          ) {
            return;
          }
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify(
                metadata && publicNowPlaying(metadata),
              )}\n\n`,
            ),
          );
        } catch (error) {
          console.error("Failed to send now-listening update", error);
          cleanup();
        }
      };

      send(getPlayingNow(user.id));

      unsubscribe = subscribe(user.id, send);
      heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch (error) {
          console.error("Failed to send now-listening heartbeat", error);
          cleanup();
        }
      }, 25_000);

      request.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
};
