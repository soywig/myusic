import { db } from "#lib/server/db/index.js";
import { track } from "#lib/server/db/schema.js";
import { cachedImage, imageResponse } from "#lib/server/image-cache.ts";
import { artHash } from "#lib/server/public-art.ts";
import { eq } from "drizzle-orm";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return new Response(null, { status: 404 });
  }

  const [row] = await db
    .select({ artUrl: track.artUrl })
    .from(track)
    .where(eq(track.id, id));
  const image = row?.artUrl
    ? await cachedImage(`track/${id}/${artHash(row.artUrl)}`, async () => row.artUrl)
    : null;

  return imageResponse(image, 604800);
};
