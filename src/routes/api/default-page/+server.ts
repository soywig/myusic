import { getGlobals } from "#lib/server/global-settings.ts";

export function GET() {
  const { defaultPage, defaultUserPage } = getGlobals();
  const path =
    defaultPage === "user" && defaultUserPage
      ? `/${defaultUserPage}`
      : "/myusic";

  return new Response(path);
}
