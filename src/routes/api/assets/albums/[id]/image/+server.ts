import { db } from "#lib/server/db/index.js";
import { album } from "#lib/server/db/schema.js";
import { cachedImage, imageResponse } from "#lib/server/image-cache.ts";
import { eq } from "drizzle-orm";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return new Response(null, { status: 404 });
  }

  const image = await cachedImage(`album/${id}`, async () => {
    const [row] = await db
      .select({ artUrl: album.artUrl })
      .from(album)
      .where(eq(album.id, id));
    return row?.artUrl;
  });

  return imageResponse(image, 604800);
};
