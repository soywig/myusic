import { auth } from "#lib/server/auth.ts";
import { error } from "@sveltejs/kit";

export async function checkPermissionFor(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (session?.user.role !== "admin") {
    error(401, "Unauthorized");
  }
}
