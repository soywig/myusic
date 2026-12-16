import { db } from "#lib/server/db/index.js";
import { artist } from "#lib/server/db/schema.js";
import { pfpUrlByArtistName } from "#lib/server/deezer.js";
import { eq } from "drizzle-orm";

export const GET = async ({ params }) => {
  const id = Number(params.id);
  const name = (await db.select().from(artist).where(eq(artist.id, id)))[0]
    .name;
  if (!name) return new Response(null, { status: 404 });
  const pfpUrl = await pfpUrlByArtistName(name);
  if (!pfpUrl) return new Response(null, { status: 404 });
  const pfpResponse = await fetch(pfpUrl);
  return new Response(pfpResponse.body);
};
