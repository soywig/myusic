import { auth } from "#lib/server/auth.js";
import {
  getGlobals,
  globalSettingsSchema,
  setGlobals,
  type GlobalSettings,
} from "#lib/server/global-settings.ts";
import { error, fail } from "@sveltejs/kit";

async function checkPermissionFor(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (session?.user.role !== "admin") {
    error(401, "Unauthorized");
  }
}

export const load = async ({ request }) => {
  await checkPermissionFor(request);
  return {
    settings: getGlobals(),
  };
};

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
