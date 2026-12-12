import {
  getTokenFromRequest,
  getUserFromRequest,
} from "#lib/server/api-token.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request }) => {
  if (!getTokenFromRequest(request)) {
    return Response.json(
      { code: 400, error: "You need to provide an Authorization token." },
      { status: 400 },
    );
  }

  const user = await getUserFromRequest(
    request,
    request.headers.get("User-Agent"),
  );
  if (user) {
    return Response.json({
        code: 200,
        message: "Token valid.",
        valid: true,
        user_name: user.name,
      });
  }

  return Response.json({
    code: 200,
    message: "Token invalid.",
    valid: false,
  });
};
