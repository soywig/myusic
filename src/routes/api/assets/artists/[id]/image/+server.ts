import { db } from "#lib/server/db/index.js";
import { artist } from "#lib/server/db/schema.js";
import { pfpUrlByArtistName } from "#lib/server/deezer.js";
import { cachedImage } from "#lib/server/image-cache.ts";
import { eq } from "drizzle-orm";

export const GET = async ({ params }) => {
  const id = Number(params.id);
  const image = await cachedImage(`artist/${id}`, async () => {
    const [row] = await db.select().from(artist).where(eq(artist.id, id));
    return row ? pfpUrlByArtistName(row.name) : null;
  });
  if (!image) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=604800", // 1 week
    },
  });
};