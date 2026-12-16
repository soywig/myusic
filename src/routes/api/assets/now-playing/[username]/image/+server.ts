import { artHash } from "#lib/server/public-art.ts";
import { cachedImage, imageResponse } from "#lib/server/image-cache.ts";
import { getPlayingNow } from "#lib/server/playing-now.ts";
import { getUserByUsername } from "#lib/server/query-helpers.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const user = await getUserByUsername(params.username);
  if (!user) return new Response(null, { status: 404 });

  const url = getPlayingNow(user.id)?.artUrl;
  const image = url
    ? await cachedImage(`now/${artHash(url)}`, async () => url)
    : null;

  return imageResponse(image, 3600);
};
