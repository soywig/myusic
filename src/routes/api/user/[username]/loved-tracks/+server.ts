import { db } from "#lib/server/db/index.ts";
import { track } from "#lib/server/db/schema.ts";
import {
  getLovedTracks,
  getUserByUsername,
  setLovedTrack,
} from "#lib/server/query-helpers.ts";
import { eq } from "drizzle-orm";
import type { RequestHandler } from "./$types";

function invalidRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

function parseTrackId(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0
    ? value
    : null;
}

async function getAuthorizedTrackRequest(
  event: Parameters<RequestHandler>[0],
): Promise<
  | { user: NonNullable<typeof event.locals.user>; trackId: number }
  | Response
> {
  const user = await getUserByUsername(event.params.username);
  if (!user) {
    return Response.json({ error: "User not found." }, { status: 404 });
  }
  if (!event.locals.user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  if (event.locals.user.id !== user.id) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await event.request.json();
  } catch {
    return invalidRequest("Request body must be valid JSON.");
  }
  const trackId =
    typeof body === "object" && body !== null && "trackId" in body
      ? parseTrackId(body.trackId)
      : null;
  if (trackId === null) {
    return invalidRequest("trackId must be a positive integer.");
  }

  return { user, trackId };
}

export const GET: RequestHandler = async ({ params }) => {
  const user = await getUserByUsername(params.username);
  if (!user) {
    return Response.json({ error: "User not found." }, { status: 404 });
  }

  return Response.json({ tracks: await getLovedTracks(user.id) });
};

export const POST: RequestHandler = async (event) => {
  const authorizedRequest = await getAuthorizedTrackRequest(event);
  if (authorizedRequest instanceof Response) return authorizedRequest;

  const existingTrack = await db
    .select({ id: track.id })
    .from(track)
    .where(eq(track.id, authorizedRequest.trackId))
    .limit(1);
  if (existingTrack.length === 0) {
    return Response.json({ error: "Track not found." }, { status: 404 });
  }

  await setLovedTrack(
    authorizedRequest.user.id,
    authorizedRequest.trackId,
    true,
  );

  return Response.json({ status: "ok" });
};

export const DELETE: RequestHandler = async (event) => {
  const authorizedRequest = await getAuthorizedTrackRequest(event);
  if (authorizedRequest instanceof Response) return authorizedRequest;

  await setLovedTrack(
    authorizedRequest.user.id,
    authorizedRequest.trackId,
    false,
  );

  return Response.json({ status: "ok" });
};
