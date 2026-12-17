import { getGlobals } from "#lib/server/global-settings.ts";
import { redirect } from "@sveltejs/kit";

export const load = async () => {
  const globals = getGlobals();
  const defaultPage =
    globals.defaultPage === "user" && globals.defaultUserPage
      ? globals.defaultUserPage
      : String();

  console.log("defaultPage", defaultPage);

  if (defaultPage) {
    redirect(302, `/${defaultPage}`);
  }
};
