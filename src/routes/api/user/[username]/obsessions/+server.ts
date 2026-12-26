import { db } from "#lib/server/db/index.ts";
import { obsession, track } from "#lib/server/db/schema.ts";
import { getUserIfAuthorized } from "#lib/server/query-helpers.ts";
import type { RequestHandler } from "@sveltejs/kit";
import { and, eq, gt } from "drizzle-orm";

function invalidRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

function parseTrackId(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
    ? value
    : null;
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

function resetUserObsession(tx: Transaction, userId: string, now: Date) {
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

  tx.delete(obsession)
    .where(
      and(eq(obsession.userId, userId), gt(obsession.startedAt, oneHourAgo)),
    )
    .run();

  tx.update(obsession)
    .set({ endedAt: now })
    .where(and(eq(obsession.userId, userId), gt(obsession.endedAt, now)))
    .run();
}

async function getAuthorizedRequest(event: Parameters<RequestHandler>[0]) {
  const user = await getUserIfAuthorized(event.params.username, event.locals);
  if (user instanceof Response) return user;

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

  const note =
    typeof body === "object" && body !== null && "note" in body
      ? typeof body.note === "string"
        ? body.note
        : null
      : null;

  return { user, trackId, note };
}

export const POST: RequestHandler = async (event) => {
  const authorizedRequest = await getAuthorizedRequest(event);
  if (authorizedRequest instanceof Response) return authorizedRequest;

  const existingTrack = db
    .select({ id: track.id })
    .from(track)
    .where(eq(track.id, authorizedRequest.trackId))
    .limit(1)
    .get();
  if (!existingTrack) {
    return Response.json({ error: "Track not found." }, { status: 404 });
  }

  const now = new Date();
  const endedAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  db.transaction((tx) => {
    resetUserObsession(tx, authorizedRequest.user.id, now);

    tx.insert(obsession)
      .values({
        userId: authorizedRequest.user.id,
        trackId: authorizedRequest.trackId,
        startedAt: now,
        endedAt,
        note: authorizedRequest.note?.slice(0, 140) || "",
      })
      .run();
  });

  return Response.json({ status: "ok" });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  const user = await getUserIfAuthorized(params.username, locals);
  if (user instanceof Response) return user;

  db.transaction((tx) => {
    resetUserObsession(tx, user.id, new Date());
  });

  return Response.json({ status: "ok" });
};
