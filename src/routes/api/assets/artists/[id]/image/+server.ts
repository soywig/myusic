import { db } from "#lib/server/db/index.js";
import { artist } from "#lib/server/db/schema.js";
import { pfpUrlByArtistName } from "#lib/server/deezer.js";
import { cachedImage, imageResponse } from "#lib/server/image-cache.ts";
import { eq } from "drizzle-orm";

export const GET = async ({ params }) => {
  const id = Number(params.id);
  const image = await cachedImage(`artist/${id}`, async () => {
    const [row] = await db.select().from(artist).where(eq(artist.id, id));
    return row ? pfpUrlByArtistName(row.name) : null;
  });
  return imageResponse(image, 604800);
};