import {
  globalSettingsSchema,
  setGlobals,
  type GlobalSettings,
} from "#lib/server/global-settings.ts";
import { fail } from "@sveltejs/kit";
import { checkPermissionFor } from "./utils";

export const actions = {
  default: async ({ request }) => {
    await checkPermissionFor(request);
    const parsed = globalSettingsSchema.safeParse(
      Object.fromEntries(await request.formData()),
    );
    if (!parsed.success) return fail(400);

    const settings: GlobalSettings = parsed.data;

    if (settings.defaultPage === "user" && !settings.defaultUserPage) {
      return fail(400, {
        defaultUserPage:
          "Default user page is required when default page is 'user'",
      });
    }

    setGlobals(settings);
  },
};
