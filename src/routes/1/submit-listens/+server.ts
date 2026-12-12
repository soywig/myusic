import { getUserFromRequest } from "#lib/server/api-token.ts";
import { submitListenBrainzPayload } from "#lib/server/listenbrainz/submit.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request }) => {
  const user = await getUserFromRequest(request);
  if (!user) {
    return Response.json(
      { code: 401, error: "A valid Authorization token is required." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { code: 400, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  return submitListenBrainzPayload(user.id, body);
};