import { mapPlayingNowToListenBrainz } from "#lib/server/listenbrainz/lb.ts";
import { getPlayingNow, getPlayingNowMetadata } from "#lib/server/playing-now.ts";
import { getUserByUsername } from "#lib/server/query-helpers.ts";
import { error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const user = await getUserByUsername(params.username);
  if (!user) throw error(404, "User not found");

  const playingNow = getPlayingNow(user.id);
  const playingNowMetadata = await getPlayingNowMetadata(user.id, playingNow);

  return Response.json(
    {
      payload: {
        count: playingNowMetadata ? 1 : 0,
        listens: playingNowMetadata
          ? [mapPlayingNowToListenBrainz(playingNowMetadata, params.username)]
          : [],
        playing_now: true,
        user_id: params.username,
      },
    },
    { status: 200 },
  );
};
