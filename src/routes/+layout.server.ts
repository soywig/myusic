import { auth } from "#lib/server/auth.ts";
import {
  getGlobals,
  type GlobalSettings,
} from "#lib/server/global-settings.ts";
import { shouldOnboardingRun } from "#lib/server/onboarding.ts";
import { getUserByUsername } from "#lib/server/query-helpers.ts";
import { defaultTheme, type UserTheme } from "#lib/theme.ts";
import { redirect } from "@sveltejs/kit";
import { getFaviconForTheme } from "./[username]/favicon";
import { hydrateTheme } from "./[username]/theme";

export const load = async ({ request, route, params, depends, url }) => {
  depends("app:user");
  const globals: GlobalSettings = getGlobals();
  const pageUser = params.username
    ? await getUserByUsername(params.username)
    : null;

  const session = await auth.api.getSession({ headers: request.headers });
  const loggedInUser = session?.user ?? null;

  if (route.id !== "/i/onboarding") {
    if (shouldOnboardingRun()) {
      redirect(302, "/i/onboarding");
    }
  }

  console.log("url", url);

  if (url.pathname === "/") {
    if (loggedInUser) {
      redirect(302, `/${loggedInUser.username}`);
    }
  }

  const pageUserTheme: UserTheme | null =
    pageUser?.theme && JSON.parse(pageUser.theme);
  const loggedInUserTheme: UserTheme | null =
    loggedInUser?.theme && JSON.parse(loggedInUser.theme);
  const theme: UserTheme = pageUserTheme
    ? hydrateTheme(pageUserTheme)
    : loggedInUserTheme
      ? hydrateTheme(loggedInUserTheme)
      : defaultTheme;

  return {
    publicGlobals: {
      defaultPage: globals.defaultPage,
      defaultUserPage: globals.defaultUserPage,
      signUpsEnabled: globals.signUpsEnabled,
      byokSpotifyEnabled: globals.byokSpotifyEnabled,
      userPfpsEnabled: globals.userPfpsEnabled,
    },
    theme: theme,
    oobColor: pageUser ? true : false,
    favicon: getFaviconForTheme(theme),
  };
};
