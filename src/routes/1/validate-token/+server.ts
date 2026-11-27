import { db } from "#lib/server/db/index.ts";
import { apiToken, user } from "#lib/server/db/schema.ts";
import { createHash } from "crypto";
import { eq } from "drizzle-orm";

export function GET({ request }: { request: Request }) {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.startsWith("Token ")
    ? authHeader?.split(" ")[1]
    : null;

  if (token) {
    // validate the token against the database
    const tokenHash = createHash("sha256").update(token).digest("hex");
    db.select()
      .from(apiToken)
      .where(eq(apiToken.tokenHash, tokenHash))
      .then((result) => {
        if (result.length > 0) {
          return new Response(
            JSON.stringify({
              code: 200,
              message: "Token valid.",
              valid: true,
              user_name: db
                .select()
                .from(user)
                .where(eq(user.id, result[0].userId))
                .then((userResult) => userResult[0]?.name || null),
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
      });
    // if you got to this point, the token is invalid
    return new Response(
      JSON.stringify({ code: 200, message: "Token invalid.", valid: false }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }

  // if you got to this point, the token is not provided
  return new Response(
    JSON.stringify({
      code: 400,
      error: "You need to provide an Authorization token.",
    }),
    { status: 400, headers: { "Content-Type": "application/json" } },
  );
}
