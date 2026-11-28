import { getUserByUsername } from "#lib/server/getUserByUsername.ts";
import { mapPlayingNowToListenBrainz } from "#lib/server/listenbrainz.ts";
import { getPlayingNow } from "#lib/server/playing-now.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const playingNow = await getPlayingNow(
    (await getUserByUsername(params.username)).id,
  );

  return Response.json(
    {
      payload: {
        count: playingNow ? 1 : 0,
        listens: playingNow
          ? [mapPlayingNowToListenBrainz(playingNow, params.username)]
          : [],
        playing_now: true,
        user_id: "soywig",
      },
    },
    { status: 200 },
  );
};
