import { getGlobals } from "#lib/server/global-settings.ts";
import { checkPermissionFor } from "./utils";

export const load = async ({ request }) => {
  await checkPermissionFor(request);
  return {
    settings: getGlobals(),
  };
};
