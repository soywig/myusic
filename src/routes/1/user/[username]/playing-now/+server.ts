import { mapPlayingNowToListenBrainz } from "#lib/server/listenbrainz/lb.ts";
import { getPlayingNow } from "#lib/server/playing-now.ts";
import { getUserByUsername } from "#lib/server/query-helpers.ts";
import { error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const user = await getUserByUsername(params.username);
  if (!user) throw error(404, "User not found");

  const playingNow = getPlayingNow(user.id);

  return Response.json(
    {
      payload: {
        count: playingNow ? 1 : 0,
        listens: playingNow
          ? [mapPlayingNowToListenBrainz(playingNow, params.username)]
          : [],
        playing_now: true,
        user_id: params.username,
      },
    },
    { status: 200 },
  );
};
